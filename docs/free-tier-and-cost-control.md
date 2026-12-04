# Hanz Automation — Free-Tier and Cost-Control Policy

## Cost objective

Target operating cost for the initial V1: **RM0 per month**.

This is a design target, not a guarantee. Cloud free tiers have quotas, eligibility rules, regional differences and exclusions. Usage beyond a free allowance can be billed.

## Non-negotiable deployment rules

1. Do not create or deploy billable cloud resources without explicit owner approval.
2. Do not enable paid APIs, paid plans, committed-use discounts or minimum instances.
3. Prefer scale-to-zero services and request-based billing.
4. Do not provision an always-on VM, managed database, load balancer, NAT gateway or paid queue for the prototype.
5. Do not store customer email bodies or attachments unless a specific workflow requirement and retention policy are approved.
6. Use mock data for development and tests.
7. Review the pricing page for each selected service and region immediately before deployment.
8. Add billing visibility and alerts before enabling real workloads.

## Initial hosting approach

- GitHub Pages remains a static dashboard preview only.
- Cloud Run is the leading candidate for a small API because it can scale to zero and has a monthly free usage allowance.
- Do not assume the entire platform is free just because Cloud Run has a free tier.
- Use an ephemeral in-process queue only for local demonstrations; it is not durable and must not be used for production jobs.
- Evaluate database and durable queue options only after measuring actual workload requirements. A free-tier database may have sleep, storage, connection, backup or retention limitations.
- Browser automation is deferred until a small proof of concept establishes its CPU, memory, runtime and networking costs. Do not run an always-on browser worker.

## Google Cloud cost guardrails

- Use a dedicated Hanz Automation project, separate from Badminton AI Coach.
- Use a supported low-cost region only after comparing regional pricing and latency.
- Set Cloud Run minimum instances to zero.
- Set conservative maximum instances, request timeouts, CPU and memory.
- Avoid Serverless VPC Access, Cloud NAT, external load balancers and always-on compute unless separately approved.
- Create billing budgets and notifications before deployment. An alerts-only budget is not a spending cap.
- Where supported, evaluate an enforceable spend-cap budget for the selected project/services. Confirm its scope and limitations before relying on it.
- Check billing after each deployment and after the first real test.

## Approval gate

Before any step that can create charges, present:
- service and region;
- expected free-tier coverage;
- possible charge sources;
- maximum configured resources;
- how to disable/delete the resource.

Proceed only after the owner explicitly approves that deployment step.

## Sources to re-check before deployment

- Google Cloud Run pricing: https://cloud.google.com/run/pricing
- Cloud Billing budgets: https://docs.cloud.google.com/billing/docs/how-to/budgets
- Spend-cap budgets: https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps

Pricing and free-tier terms can change. Re-check them before every production deployment.
