"""Exercise contract policy with isolated storage and synthetic web responses."""
import json
import runpy
import sys
import unittest
from types import SimpleNamespace as NS
from unittest.mock import patch


class DecisionTests(unittest.TestCase):
    def setUp(self):
        self.issue = "https://raw.githubusercontent.com/github/advisory-database/main/advisories/github-reviewed/2021/08/GHSA-fg47-3c2x-m2wr/GHSA-fg47-3c2x-m2wr.json"
        self.release = "https://raw.githubusercontent.com/OpenZeppelin/openzeppelin-contracts/v4.3.1/CHANGELOG.md"
        self.rating = "CRITICAL"
        self.version = "4.3.1"
        self.answers = []
        def fetch(url):
            if url == self.release:
                return NS(body=b"## 4.3.1 (date)\nMaintenance fix")
            return NS(body=json.dumps({
                "id": "GHSA-fg47-3c2x-m2wr", "modified": "date",
                "database_specific": {"severity": self.rating},
                "summary": "Test", "details": "Test",
                "affected": [{"package": {"name": "@openzeppelin/contracts", "ecosystem": "npm"},
                              "ranges": [{"events": [{"fixed": self.version}]}]}]
            }).encode())
        def consensus(leader, validator):
            result = leader()
            if not validator(NS(calldata=result)):
                raise ValueError("disagreement")
            return result
        identity = lambda f: f
        gl = NS(Contract=object, message=NS(sender_address="test"),
                public=NS(write=identity, view=identity),
                vm=NS(Return=NS, run_nondet=consensus, UserError=ValueError),
                nondet=NS(web=NS(get=fetch), exec_prompt=lambda *a, **k: self.answers.pop(0)))
        module = NS(gl=gl, TreeMap=dict, DynArray=list, u8=int, u64=int, allow_storage=identity)
        with patch.dict(sys.modules, genlayer=module):
            self.c = runpy.run_path("contracts/kintsugi_bounty_arbiter.py")["KintsugiBountyArbiter"]()
        self.c.cases, self.c.ids = {}, []
        self.key = self.open_case()

    def open_case(self):
        return self.c.open_fracture("Example", "OpenZeppelin/openzeppelin-contracts",
                                    "test", "0 GEN", self.issue, self.release, "Match severity")

    def assess(self, severity, score=90):
        self.answers = [dict(severity=severity, confidence_score=s, justification="Review") for s in (90, score)]
        return self.c.arbitrate_fracture(self.key)

    def test_finality(self):
        self.assertEqual(self.assess("CRITICAL", 65)["payout_bps"], 10000)
        with self.assertRaisesRegex(ValueError, "already"):
            self.assess("CRITICAL")

    def test_disagreement(self):
        with self.assertRaisesRegex(ValueError, "disagreement"):
            self.assess("CRITICAL", 64)
        self.assertEqual(self.c.get_fracture(self.key)["status"], "OPEN")

    def test_wrong_version(self):
        self.version = "4.3.2"
        with self.assertRaisesRegex(ValueError, "EXTERNAL"):
            self.assess("CRITICAL")
        self.assertEqual(self.c.get_kiln_stats()["total_audits"], 0)

    def test_schedule(self):
        for rating, severity, bps in [("HIGH", "HIGH", 6000), ("MODERATE", "LOW", 2000), ("HIGH", "REJECTED", 0)]:
            self.key = self.open_case()
            self.rating = rating
            self.assertEqual(self.assess(severity)["payout_bps"], bps)
        self.assertEqual(self.c.get_kiln_stats()["open_count"], 1)

    def test_invalid_source(self):
        self.issue += "?redirect"
        with self.assertRaisesRegex(ValueError, "EXPECTED"):
            self.open_case()
