# Sabseg · material de trabajo

- `metricas/`: mediciones (peso, LCP, CLS, axe y móvil) de la web original, la optimizada y las novedades.
- `capturas/`: capturas de la web original.
- `informe/`: informe para el cliente, en PDF y PowerPoint (el de Google Slides sale de este último).

## Regenerar el informe

Los textos están en `informe/informe.json`; las cifras de las tablas y gráficas salen de `metricas/`.
`$SK` es la carpeta de la skill `web-relanzamiento-rgd`.

```bash
cd docs/research/sabseg/informe
python3 $SK/scripts/build_report.py informe.json
node $SK/scripts/export_report.cjs informe.html "Informe-web-Sabseg.pdf"
# Las diapositivas usan otra captura móvil en la portada, porque su marco es menos alto
sed 's#"movil":"assets/nov-m-ciber.jpg"#"movil":"assets/portada-movil-diapositivas.jpg"#' informe.json > informe-diapositivas.json
python3 $SK/scripts/build_slides.py informe-diapositivas.json
```
