import os
from unittest import mock

from django.test import SimpleTestCase

from config.settings import env_list


class EnvListTests(SimpleTestCase):
    def test_default_when_unset(self):
        with mock.patch.dict(os.environ, clear=False):
            os.environ.pop("X_HOSTS", None)
            self.assertEqual(env_list("X_HOSTS", "localhost,127.0.0.1"), ["localhost", "127.0.0.1"])

    def test_strips_whitespace_and_drops_empties(self):
        with mock.patch.dict(os.environ, {"X_HOSTS": " a.com, ,b.com ,,"}):
            self.assertEqual(env_list("X_HOSTS", "x"), ["a.com", "b.com"])
