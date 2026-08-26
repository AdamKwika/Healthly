# Health-Life

Prosta, w 100% statyczna aplikacja do liczenia wartości odżywczych diety.

Bez kont. Bez backendu. Bez śledzenia. Bez moralizowania, że „jesz źle”.

Po prostu dodajesz produkty i ilości — aplikacja sumuje kalorie, makro, witaminy i minerały.

---

## Features

- **Calculator** — live sum of nutrients from selected products
- **Product wiki** — searchable database (~140 products)
- **Ready diets** — example meal sets with full breakdown
- **Personas** — profiles with BMR / TDEE / BMI (Mifflin–St Jeor)
- **Analysis** — compare intake vs approximate daily targets (meal or full day)
- **i18n** — Polish & English (product names translated too)
- **Local only** — language & personas stored in `localStorage`

All nutrient values are **per 100 g** of product (unless the name says otherwise, e.g. cooked rice).

---

## Run

No build step. Open `index.html` in a browser, or serve the folder:

```bash
# example
npx serve .
# or
python3 -m http.server 8080
```

Files that must sit next to each other:

```
index.html
app.js
lang.js
style.css
products.json
```

---

## Stack

- Vanilla HTML / CSS / JS
- No frameworks, no npm runtime dependency
- Data: `products.json`
- Translations: `lang.js`

---

## Data notes

- Product nutrition is averaged / approximate (mainly USDA-style references).
- Real food varies by variety, season, and preparation.
- Vitamin D and similar micros are in the units shown in the UI (µg / mg).
- The database mixes common raw and cooked items — check the product name.

---

## Creator

IT student from Poland. Built this because most diet apps lecture you without knowing your body, lifestyle, or goals. This one just counts.

---

## License

MIT — do whatever you want, just keep the license notice.

See [LICENSE](LICENSE).
