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
| `optional` | Adds “(optional)” after the label, for a form where most fields are required |
| `group` | The control is a set of options. Names the set through `aria-labelledby` |
| `id` | Control id. Generated when left out |

Slots: default (`{ control }`), `label-aside` for something opposite the label, and `message-aside` for something opposite the hint, such as a character count.

Make sure you bind `control` to your input. It contains the `id` and the ARIA attributes that connect the input to its label, hint and error.

## Validation

`required` adds the asterisk, but doesn't check anything. Validate with useXForm and pass the message to `error`:

```html
<XField v-slot="{ control }" label="Notes" :error="form.errors.notes" required>
    <MyControl v-bind="control" v-model="form.notes" />
</XField>
```

## Custom layout

If you need a different layout, the label, hint and error are also available as separate components:

```html
<XFormLabel for="notes" required>Notes</XFormLabel>
<MyControl id="notes" v-model="notes" aria-describedby="notes-hint" />
<XFieldHint id="notes-hint">Only your team can see this</XFieldHint>
```
