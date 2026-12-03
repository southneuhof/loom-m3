import io
import json
import os
import subprocess
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from tempfile import TemporaryDirectory
from time import sleep
from zipfile import ZipFile

repository = "southneuhof/loom-m3"
origin = "https://loom-m3.southneuhof.tech"
root = Path(__file__).resolve().parent.parent
state = Path(os.environ.get("XDG_STATE_HOME", Path.home() / ".local/state")) / "loom-m3-docs-deploy"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def github(path, token):
    return urllib.request.Request(
        f"https://api.github.com/repos/{repository}/{path}",
        headers={"Authorization": f"Bearer {token}", "User-Agent": "loom-m3-docs-deploy"},
    )


def read_json(request):
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.load(response)


def artifact_zip(artifact, token):
    request = github(f"actions/artifacts/{artifact['id']}/zip", token)
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=20) as response:
            return ZipFile(io.BytesIO(response.read()))
    except urllib.error.HTTPError as error:
        if error.code != 302:
            raise
        url = error.headers["Location"]
        if urllib.parse.urlparse(url).scheme != "https":
            raise ValueError("GitHub artifact download requires HTTPS") from None
        with urllib.request.urlopen(url, timeout=45) as response:
            return ZipFile(io.BytesIO(response.read()))


def verify_build(assets, commit):
    if json.loads((assets / "build-info.json").read_text()) != {"commit": commit}:
        raise ValueError("The artifact does not match the verified commit")
    if not (assets / "index.html").is_file():
        raise ValueError("The artifact has no index page")
    for framework in ("", "react", "astro", "web"):
        directory = assets / "r" / framework
        if not (directory / "all.json").is_file():
            raise ValueError(f"Missing registry at {directory}")


def confirm_live(commit):
    request = urllib.request.Request(
        f"{origin}/build-info.json?commit={commit}", headers={"User-Agent": "loom-m3-docs-deploy"},
    )
    for _ in range(8):
        try:
            if read_json(request) == {"commit": commit}:
                return
        except (OSError, ValueError):
            pass
        sleep(3)
    raise RuntimeError(f"Cloudflare does not serve the verified commit {commit}")


def main():
    auth = subprocess.run(
        ["git", "credential", "fill"], input="protocol=https\nhost=github.com\n\n",
        text=True, capture_output=True, check=True,
        env={**os.environ, "GIT_TERMINAL_PROMPT": "0"},
    ).stdout
    token = dict(line.split("=", 1) for line in auth.splitlines() if "=" in line)["password"]
    runs = read_json(github(
        "actions/workflows/validation.yml/runs?branch=main&event=push&status=success&per_page=1", token
    ))["workflow_runs"]
    if not runs:
        return
    run = runs[0]
    commit = run["head_sha"]
    last_deploy = state / "commit"
    if last_deploy.exists() and last_deploy.read_text().strip() == commit:
        return
    branch = read_json(github("branches/main", token))
    if branch["commit"]["sha"] != commit:
        return
    artifacts = read_json(github(f"actions/runs/{run['id']}/artifacts", token))["artifacts"]
    artifact = next((asset for asset in artifacts if asset["name"] == "loom-m3-docs" and not asset["expired"]), None)
    if artifact is None:
        return

    state.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=state) as temporary:
        scratch = Path(temporary)
        assets = scratch / "site"
        assets.mkdir()
        with artifact_zip(artifact, token) as archive:
            for member in archive.infolist():
                path = Path(member.filename)
                if path.is_absolute() or ".." in path.parts:
                    raise ValueError(f"Invalid artifact path: {member.filename}")
            archive.extractall(assets)
        verify_build(assets, commit)
        if read_json(github("branches/main", token))["commit"]["sha"] != commit:
            return
        subprocess.run(
            ["wrangler", "deploy", "--assets", str(assets)],
            cwd=root, check=True, env={**os.environ, "WRANGLER_SEND_METRICS": "false", "TMPDIR": temporary},
        )
    confirm_live(commit)
    pending = state / "commit.new"
    pending.write_text(commit + "\n")
    pending.replace(state / "commit")
    print(f"Deployed {commit} from GitHub Actions run {run['id']}")


if __name__ == "__main__":
    main()
