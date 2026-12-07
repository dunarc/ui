# XField

Label, hint and error around a form control. Every form component already includes it, so use it directly only when building a new control.

```vue
<XField label="Notes" hint="Optional" :error="errors.notes" v-slot="{ control }">
    <MyControl v-bind="control" v-model="notes" />
</XField>
```

| Prop | Purpose |
| --- | --- |
| `label`, `hint`, `error` | Text. `error` replaces `hint` |
| `required` | Shows the asterisk and sets `aria-required` |
| `group` | The control is a set of options. Names the set through `aria-labelledby` |
| `id` | Control id. Generated when left out |

Slots: default (`{ control }`) and `label-aside` for something opposite the label.

- Always bind `control`. It carries the id and ARIA attributes.
- `required` does not validate. Validate with `useXForm` from `form`, and pass `form.errors.name` to `error`.
- `XFormLabel`, `XFieldHint` and `XErrorTip` are exported for custom layouts.
