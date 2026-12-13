import cv2 as c, numpy as np, json
from scipy.interpolate import PchipInterpolator, CubicSpline

c.setNumThreads(3)
events = json.load(open("match.json"))["touch"]


def S(x):
    return np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))


def env(i, b, e, up=16, down=17):
    return S((i - b) / up) * (1 - S((i - e) / down))
