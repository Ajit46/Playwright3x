TestPilot AI is an AI-powered failure analysis and healing assistant built on our existing Playwright automation framework.

Whenever a test fails, it automatically collects screenshots, DOM, iframe information and failure details. GitHub Copilot, guided by our custom TestPilot AI skill, analyzes this evidence to identify root causes across both locator issues and automation logic issues.

We also use Playwright MCP for optional live browser inspection and locator validation. Finally, it recommends corrections and waits for developer approval before any code modification.

The objective is to reduce manual debugging effort and make automation failure resolution faster and more intelligent.