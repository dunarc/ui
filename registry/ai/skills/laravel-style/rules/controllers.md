# Controllers

This is an Inertia application, so pages get their data from controllers, not from a JSON API.

- Thin: authorise, accept a Form Request, call an Action, then return an Inertia page or a redirect.
- No multi-step writes, mail or other side effects in a controller.
- Page names match the file under `resources/js/pages` exactly, such as `Inertia::render('orders/Index')`.
- Shape what a page gets. Never pass a whole model with its hidden fields.
- Redirect with a flash message: `back()->with('success', 'Saved.')`. The keys are `success`, `error`, `warning` and `info`.
