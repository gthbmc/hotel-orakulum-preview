"""Publish only the generated website to the dedicated Pages repository."""
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

HOST = 'hotel-orakulum.eu'
REMOTE = 'https://github.com/hotel-orakulum/hotel-web'


def update(site, mirror, sha):
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=mirror, text=True).strip()

    if git('remote', 'get-url', 'origin').removesuffix('.git') != REMOTE:
        raise ValueError('Wrong mirror repository')
    if git('branch', '--show-current') != 'main' or git('status', '--porcelain'):
        raise ValueError('Expected a clean checkout of the mirror main branch')
    if not re.fullmatch('[a-f0-9]{40}', sha):
        raise ValueError('Invalid source revision')
    if any(p.is_symlink() for root in [site, mirror] for p in root.rglob('*')):
        raise ValueError('Unexpected symbolic link')
    if (mirror / 'CNAME').read_text().strip() != HOST:
        raise ValueError('Check the custom domain of the mirror')
    if json.loads((site / 'version.json').read_text()) != {'commit': sha, 'domain': HOST}:
        raise ValueError('Wrong build')
    if any((site / path).exists() for path in ['.git', '.github', 'CNAME', 'README.md', 'tools']):
        raise ValueError('Expected only the static website')
    for required in ['index.html', 'sw.js', 'app.js', 'share/sk/index.html']:
        if not (site / required).is_file():
            raise ValueError('Missing ' + required)

    # Track exactly which files this job manages. Leave all other files alone.
    inventory = mirror / '.hotel-files'
    old = set(inventory.read_text().splitlines()) if inventory.exists() else set()
    new = {p.relative_to(site).as_posix() for p in site.rglob('*') if p.is_file()}
    for name in old | new:
        if not re.fullmatch(r'[A-Za-z0-9_-][A-Za-z0-9_./-]*', name) or '..' in name or name in {'CNAME', 'README.md'}:
            raise ValueError('Unexpected file path')
        if name not in old and (mirror / name).exists():
            raise ValueError('Refusing to overwrite an unmanaged file: ' + name)
    for name in old - new:
        (mirror / name).unlink(missing_ok=True)
    shutil.copytree(site, mirror, dirs_exist_ok=True)
    (mirror / '.nojekyll').touch()
    inventory.write_text(''.join(f'{name}\n' for name in sorted(new)))
    git('add', '--all')
    if git('status', '--porcelain'):
        git('-c', 'user.name=github-actions[bot]', '-c',
            'user.email=41898282+github-actions[bot]@users.noreply.github.com',
            'commit', '-m', 'Hotel Orákulum ' + sha)
        git('push', 'origin', 'HEAD:refs/heads/main')
    else:
        print('The mirror already contains this version.')


if __name__ == '__main__':
    update(Path(sys.argv[1]).resolve(strict=True), Path(sys.argv[2]).resolve(strict=True), sys.argv[3])
