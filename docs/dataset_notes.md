# Dataset Notes

## Dataset Layout

```text
data/
├── raw/garbage_classification/
├── train/
├── validation/
└── test/
```

## Classes

- `battery`
- `biological`
- `cardboard`
- `clothes`
- `glass`
- `metal`
- `paper`
- `plastic`
- `shoes`
- `trash`

## Data Quality Considerations

The classes contain visually similar materials. Biological waste can resemble cardboard, glass objects can be confused with transparent plastic, and background objects can trigger open-vocabulary detection. Evaluation should therefore include difficult examples, not only clean class samples.

## Recommended Dataset Improvements

1. Remove duplicates and near-duplicates across splits.
2. Check class balance and document the number of images per class.
3. Add difficult lighting, clutter, distance, and occlusion examples.
4. Add explicit negative examples for furniture and people.
5. Keep a frozen test set for final comparison.
