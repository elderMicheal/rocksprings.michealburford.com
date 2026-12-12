# Standalone Rock Springs architecture

Rock Springs and Draftworks/Writing Monitor are independent applications. The website is not a consumer of the writing platform. An optional widget is an isolated presentation embed; its failure may affect only the widget. Ordinary outbound links are not runtime dependencies.

```text
Website-owned release + exhibits + assets
    -> React website + same-origin Worker
    -> Cloudflare custom domain

Writing Monitor (separate app)
    -> optional isolated widget
```

The Worker and browser fallback use src/content/site-publication.json, with the existing local reader schema and endpoints. There is no external manuscript request, automatic import, or stale browser publication cache. Current reading releases are empty until explicitly approved. Historical fixture and reviewed map provenance are not active public releases.

The build uses local checked-in inputs and independent deployment. Maps and models remain site assets; toolchain reads explicit local inputs only. No cross-repository workflows or credentials. Health reports site availability and local release state separately.
