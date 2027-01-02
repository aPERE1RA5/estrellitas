# ☁️ Los copos de las nubes de plastilina, en acuarela: aguadas sacadas de los cúmulos de la AS-1, sin su color, y un arco de tinta suelto (`copo-arco`). La luz de arriba y la sombra de abajo las pone el juego, según dónde esté cada copo. Uso: copos.py <hojas> <dibujos/nubes> (después de nubes.py)
import sys, cv2, numpy as np
H, O = sys.argv[1:3]; N = 200; im = cv2.imread(f'{H}/AS-1.jpg').astype(np.float32); yy, xx = np.mgrid[:N, :N] / (N / 2) - 1 + 1 / N; an, rr = np.arctan2(yy, xx), np.hypot(xx, yy)
su = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
for i, (x, y) in enumerate([(2085, 800), (2200, 860), (2290, 800)]):
    t = cv2.resize(cv2.bilateralFilter(im[y:y + 190, x:x + 190], 7, 30, 5), (N, N), interpolation=cv2.INTER_CUBIC); t = t - cv2.GaussianBlur(t, (0, 0), 55); m = np.clip(t.mean(2) / 42, -1, 1)[..., None]
    c = np.float32([250, 247, 244]) * (1 + .03 * m) + np.minimum(m, 0) * np.float32([26, 46, 62]) + np.clip(t - t.mean(2, keepdims=True), -14, 14) * .7; d = rr + .05 * np.sin(an * 4 + i) + .03 * np.sin(an * 9 + 2 * i); c = c - (np.exp(-((d - .80) / .03) ** 2) * (yy < .3) * 10)[..., None]
    cv2.imwrite(f'{O}/copo-{i + 1}.webp', np.dstack([np.clip(c, 0, 255), su(.97, .80, d) * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
g = .018 + .022 * np.sin(an * 1.9 + .6) ** 2; a = su(g + .02, g, np.abs(rr - .90 - .02 * np.sin(an * 5))) * su(2.75, 2.45, np.abs(an + 1.75) * 2.2) * .9; cv2.imwrite(f'{O}/copo-arco.webp', np.dstack([np.full((N, N, 3), (92, 56, 42), np.float32), a * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
