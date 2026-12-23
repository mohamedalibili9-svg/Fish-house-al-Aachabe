# Fish House Al Aachabe

Two websites in one repository.

| Site | Folder | Live |
|---|---|---|
| Majorelle | repository root (`index.html`) | https://fishhousealaachabe.vercel.app |
| Gueliz | `gueliz/` | its own Vercel project, see below |

## Deploying the Gueliz site as a separate Vercel project
1. On vercel.com choose **Add New → Project** and import this repository.
2. Open **Root Directory → Edit** and select `gueliz`.
3. Framework preset **Other**, leave build settings empty, click **Deploy**.

The existing Majorelle project keeps serving the root `index.html` and is not affected. Settings for the Gueliz site are explained in `gueliz/README.md`.
