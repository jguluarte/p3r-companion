#!/usr/bin/env python3
import sys
import time
import fcntl
import subprocess
from pathlib import Path


class StoryReport:
    def __init__(self, sha):
        self.sha = sha
        self.log = git_common_dir() / f"story-report-{sha[:7]}.log"

    def post_in_background(self):
        job = [__file__, self.sha]

        with self.log.open("w") as log:
            subprocess.Popen(
                job, stdout=log, stderr=log, start_new_session=True)

        print(f"Story report running in the background: tail -f {self.log}")

    def post(self):
        if not Commit(self.sha).reaches_github():
            print(f"{self.sha} did not reach GitHub within a minute")
            return

        one_report_at_a_time = git_common_dir() / "story-report.lock"
        report = ["make", "test-story-with-gh-report", f"SHA={self.sha}"]

        with one_report_at_a_time.open("w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            subprocess.run(report)


class Commit:
    def __init__(self, sha):
        self.sha = sha

    def reaches_github(self):
        give_up_at = time.monotonic() + 60

        while not self.is_on_github():
            if time.monotonic() > give_up_at:
                return False

            time.sleep(2)

        return True

    def is_on_github(self):
        endpoint = f"repos/jguluarte/p3r-companion/commits/{self.sha}"
        lookup = subprocess.run(["gh", "api", endpoint], capture_output=True)

        return lookup.returncode == 0


def git_common_dir():
    rev_parse = ["git", "rev-parse", "--git-common-dir"]
    common_dir = subprocess.run(rev_parse, capture_output=True, text=True)

    return Path(common_dir.stdout.strip()).resolve()


if __name__ == "__main__":
    StoryReport(sys.argv[1]).post()
