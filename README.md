# Tracewell

A Playwright test-reporting dashboard. CI uploads run results — pass/fail outcomes, retries, screenshots, and traces — and Tracewell shows run history, failures, flaky tests, and trends, so the team doesn't have to dig through CI logs.

## Status

Nothing is built yet. This repo is starting fresh: no CLI, no backend, no frontend, no infra. See [GitHub Issues](https://github.com/YahyaQandel/tracewell/issues) and the [project board](https://github.com/users/YahyaQandel/projects/6) for what's planned.

## Development

This project is built via an agent pipeline: each ticket goes through product-owner spec → architect design → TDD implementation → review → testing before merge. Config lives in [`pipeline.toml`](pipeline.toml).
