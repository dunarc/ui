# XLoader

A small loading animation. For a whole page or card, prefer a skeleton.

```vue
<XLoader label="Loading reviews" />
<XLoader variant="ring" size="lg" label="Uploading" />
```

| Prop | Values | Default |
| --- | --- | --- |
| `variant` | `dots`, `ring`, `spokes`, `bars`, `pulse`, `bounce` | `components.loader.variant` in `config.ts` |
| `size` | `sm` 16px, `md` 20px, `lg` 32px | `md` |
| `label` | Read by screen readers | none |

- Import from `@/components/x/loaders`.
- It takes the surrounding text colour.
- Pass `label` unless visible text already says what is loading.
- Inside a button, use `<XButton loading>` instead.
