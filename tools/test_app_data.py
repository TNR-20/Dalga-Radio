#!/usr/bin/env python3
"""
Offline tests for tools/app_data.py: the BBC stays out of the app's station data (/app/v1/), and nothing else does.

    python3 tools/test_app_data.py

Runs app_data.write() on the real hand-picked stations and a few made-up directory rows (no Radio Browser call).
"""

import json
import os
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import app_data  # noqa: E402
import server  # noqa: E402


def row(name, url, homepage="", country="GB"):
    """A Radio Browser row, as rb_all() gets it."""
    return {"stationuuid": f"test-{abs(hash((name, url))):x}", "name": name, "url_resolved": url, "url": url,
            "homepage": homepage, "countrycode": country, "tags": "news", "codec": "MP3", "bitrate": 128,
            "hls": 0, "favicon": "", "state": ""}


BBC_ROWS = [
    row("BBC Radio 2", "http://as-hls-ww-live.akamaized.net/pool_74208725/live/ww/bbc_radio_two/x.m3u8",
        "https://www.bbc.co.uk/sounds/play/live:bbc_radio_two"),
    row("bbc 2", "http://as-hls-ww-live.akamaized.net/pool_74208725/live/ww/bbc_radio_two/x.m3u8"),   # path only
    row("BBC World Service", "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service"),             # stream only
    row("Some Relay", "http://relay.example.net:8000/s", "https://www.bbc.com/"),                    # homepage only
    row("Radio 1 Anthems", "https://as-hls-ww.live.cf.md.bbci.co.uk/pool_1/live/ww/bbc_radio_one_anthems/a.m3u8"),
    row("BBC Nepali", "https://stream.live.vc.bbcmedia.co.uk/bbc_nepali_radio", "bbc.co.uk", country="NP"),
]
OTHER_ROWS = [
    row("RADIO BBC NEWS HAITI", "http://stream.zeno.fm/hpdayz31vd0uv", "http://www.bbcnewshaiti.com", country="HT"),
    row("Radio Logo", "https://stream.example.cl/logo.mp3", "https://www.bbc.la", country="CL"),
    row("Look-alike", "https://notbbc.com/live.mp3", "https://bbc.co.uk.example.org/"),
    row("Classic FM", "https://media-ice.musicradio.com/ClassicFMMP3", "https://www.classicfm.com"),
]


class AppData(unittest.TestCase):
    def setUp(self):
        self.out = tempfile.mkdtemp(prefix="dalga-app-test-")
        self.addCleanup(shutil.rmtree, self.out)
        self.handpicked = server.stations()["list"]
        rows = {}
        for r in BBC_ROWS + OTHER_ROWS:
            rows.setdefault(r["countrycode"], []).append(r)
        self.fallback = {"NP": rows.pop("NP")}   # one country's full download fails: its website rows are used
        real_fetch = app_data.fetch_all
        app_data.fetch_all = lambda codes, workers=6: (
            {c: rows.get(c, []) for c in codes if c != "NP"}, {c: OSError("down") for c in codes if c == "NP"})
        self.addCleanup(setattr, app_data, "fetch_all", real_fetch)

    def written(self):
        folder = os.path.join(self.out, *app_data.APP_DIR, "stations")
        stations = []
        for name in os.listdir(folder):
            with open(os.path.join(folder, name), encoding="utf-8") as fh:
                stations += json.load(fh)["stations"]
        return stations

    def test_bbc_left_out(self):
        codes = sorted({s["country"] for s in self.handpicked} | {"HT", "CL", "NP"})
        left_out = app_data.write(self.out, self.handpicked, [], codes, fallback_rows=self.fallback)
        stations = self.written()
        names = {s["name"] for s in stations}
        ids = {s["id"] for s in stations}
        self.assertFalse([s["name"] for s in stations if app_data.is_bbc(s)])
        self.assertFalse(any(s["id"].startswith("bbc-") for s in stations), "a hand-picked BBC station is in")
        self.assertFalse(any(str(s.get("schedule", "")).startswith("bbc:") for s in stations))
        for r in BBC_ROWS:
            self.assertNotIn("rb-" + r["stationuuid"], ids, r["name"])
        # …and everything else is still there: the other picks and the stations with "BBC" only in their name
        bbc_picks = {s["id"] for s in self.handpicked if s["id"].startswith("bbc-")}
        self.assertTrue(bbc_picks)
        self.assertEqual({s["id"] for s in self.handpicked} - bbc_picks, {s["id"] for s in stations if s.get("pick")})
        for r in OTHER_ROWS:
            self.assertIn(r["name"], names)
        self.assertEqual(len(left_out), len(bbc_picks) + len(BBC_ROWS))
        # the website's own list is untouched
        self.assertTrue(bbc_picks <= {s["id"] for s in server.stations()["list"]})

    def test_check_stops_a_bbc_station(self):
        folder = os.path.join(self.out, *app_data.APP_DIR)
        os.makedirs(os.path.join(folder, "stations"))
        with open(os.path.join(folder, "stations", "GB.json"), "w", encoding="utf-8") as fh:
            json.dump({"stations": [s for s in self.handpicked if s["id"] == "bbc-6-music"]}, fh)
        with self.assertRaises(SystemExit):
            app_data.check(folder)


if __name__ == "__main__":
    unittest.main()
