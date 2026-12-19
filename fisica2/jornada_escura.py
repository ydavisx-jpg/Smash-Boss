# Versões com fundo escuro das imagens-chave da jornada.
# Objeto: recortado com rembg (bordas limpas). Sombra: o quanto cada ponto é mais escuro que o fundo ao redor.
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from rembg import remove, new_session
ESCURO = np.array([21, 18, 16], float)
s = new_session('isnet-general-use')
def borrar(x, sg): return gaussian_filter(x, sigma=(sg, sg, 0) if x.ndim == 3 else sg)
for k in 'abcd':
    pil = Image.open(f'assets/jornada/chaves/{k}.webp').convert('RGB')
    im = np.asarray(pil).astype(float)
    m = np.asarray(remove(pil, session=s, only_mask=True)).astype(float) / 255
    m = np.clip((m - 0.1) / 0.8, 0, 1)
    # fundo local: média do fundo em volta, ignorando o objeto
    w = (gaussian_filter(m, 6) < 0.05).astype(float)
    bg = borrar(im * w[..., None], 60) / np.maximum(borrar(w, 60), 1e-4)[..., None]
    # tira o creme que ficou grudado na borda do objeto
    fg = np.clip((im - (1 - m)[..., None] * bg) / np.maximum(m, 0.05)[..., None], 0, 255)
    # sombra: só onde é bem mais escuro que o fundo ao redor
    L, Lb = im.mean(2), bg.mean(2)
    som = np.clip(((Lb - L) / np.maximum(Lb, 1) - 0.06) / 0.45, 0, 1)
    som = gaussian_filter(som, 2) * (1 - m)
    out = m[..., None] * fg + (1 - m)[..., None] * ((1 - som)[..., None] * ESCURO)
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f'assets/jornada/escuro/chaves/{k}.webp', quality=88, method=6)
    print(k, 'ok')
