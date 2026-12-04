# Export mappings

For each DDI export, two lists describe how the fields of the internal data model (`src/models`) are written:

| Export | Formatter | Mapped fields | Unmapped fields |
|---|---|---|---|
| DDI Codebook 2.5 (XML) | `src/modules/formatters/ddi-c-xml.ts` | [mapped](ddi-codebook-2.5-mapped-fields.md) | [unmapped](ddi-codebook-2.5-unmapped-fields.md) |
| DDI Lifecycle 3.3 (XML) | `src/modules/formatters/ddi-l-xml.ts` | [mapped](ddi-lifecycle-3.3-mapped-fields.md) | [unmapped](ddi-lifecycle-3.3-unmapped-fields.md) |
| DDI Lifecycle 4.0 (JSON) | `src/modules/formatters/ddi-40-l-json.ts` | [mapped](ddi-lifecycle-4.0-mapped-fields.md) | [unmapped](ddi-lifecycle-4.0-unmapped-fields.md) |
| DDI-CDI 1.0 (JSON-LD) | `src/modules/formatters/ddi-cdi-json-ld.ts` | [mapped](ddi-cdi-1.0-mapped-fields.md) | [unmapped](ddi-cdi-1.0-unmapped-fields.md) |

The CSV, Markdown and HTML exports are not covered: they are not mappings to a metadata standard.

## Conventions

- **Model fields** are written as paths in the `Dataset` object, e.g. `studyInformation.funders[]` or
  `columns[].codeValues[].label`; `[]` stands for every entry of a list.
- **XML exports**: the path in the export is an XPath with the namespace prefixes used in the export.
  Positions are omitted, so a path stands for every repetition of an element.
- **JSON exports**: the path is a `Class.property` chain, starting at the class of the object
  (`$type` in DDI Lifecycle 4.0, `@type` in DDI-CDI). `›` steps into a nested object of the named class,
  e.g. `WideDataset.catalogDetails › CatalogDetails.title`.
- *(within value)* marks a field that is part of a longer value, such as a UUID inside a URN or `@id`.
- A qualifier in italics, e.g. *type Subtitle:*, gives the condition under which a path is used.

## How the lists were produced

The lists describe the formatters as of the commit named in each file. They were produced in two steps:

1. **Trace.** Every field of a fully populated `Dataset` got a unique marker value, with one variable per
   representation type (coded, numeric, decimal, text, date/time), one question per answer type including a grid,
   all instruction types and every study information field. The four formatters were run on it, and every
   marker found in the output was recorded with its XPath or class/property path.
2. **Code review.** Fields that cannot be traced by their value were added from reading the formatters:
   flags and types that select an element (`coded`, `hasIntendedDataType.type`, `answerType`, `multipleItems`,
   title type, role), values mapped to an enumeration (`varFormat`), and derived values such as counts and statistics.

Fields that are neither traced nor read by a formatter are listed as unmapped.

## Regenerating the lists

When a formatter or the data model changes, regenerate the lists from the repository root:

```sh
npm run docs:mappings
```

The scripts are in `scripts/export-mappings/`:

- `trace.mts` builds the marker dataset, runs the four formatters and writes `trace.json` plus the four
  exports to a temporary folder (`<tmp>/nectar-export-trace`, or the folder given as first argument).
- `gen-docs.cjs` writes the lists into `docs/` from `trace.json`. The code-review step lives here as annotations:
  notes and paths for fields that cannot be traced by value, and remarks for unmapped fields.
- `check-coverage.cjs` lists model properties that a formatter reads but that the trace did not find.
  Run it after `trace.mts` to see which annotations in `gen-docs.cjs` may need updating.

New model fields must also be given a marker in `trace.mts`, otherwise they are missing from the lists.

## Issues noticed while documenting

These are reported in the notes of the lists; they are not fixed by this documentation.

- **DDI Codebook 2.5**: `var/sumStat` min/max are computed from `columns[].valuesUnique`; an empty list
  produces `Infinity`/`-Infinity`.
- **DDI Lifecycle 3.3**: the code list of a grid dimension uses `answerCodesReference` where `itemCodesReference`
  would be expected; the programming instruction is written as `d:InterviewerInstructionReference` on the question construct.
- **DDI Lifecycle 4.0**: the variable ID is `columns[].id`, not `columns[].uuid`; code lists are referenced but not written.
- **DDI-CDI 1.0**: the classes are written as `WideDataset` and `PhysicalDataset`, while CDI 1.0 uses
  `WideDataSet` and `PhysicalDataSet`; the variable label is written into `LabelForDisplay.locationVariant`;
  code values are written as untyped objects; `AttributeComponent` and `MeasureComponent` reference `#<uuid>`,
  which is not defined in the document.
