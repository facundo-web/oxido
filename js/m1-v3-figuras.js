'use strict';
// Filos de luz fría por hora (alfa por hora; una hora que no está = sin filo). Para volver atrás el del dron:
// dron:{tarde:1,noche:1}. Dirección, 15 dic: con el cielo nuevo de M1 el del dron se apaga (2,39 contra el cielo;
// la tinta sola da más de 5). La tuerca de Bulón también se apaga (Personajes, entrega 58): el filo iba por fuera de la
// tinta y al amanecer daba 1,12 contra el cielo; con las nubes de la arena, de tarde y de noche 1,0–1,2. La tinta sola cierra
// la cabeza. Para volver atrás: tuerca:{amanecer:0.6,tarde:1,noche:1}.
const V3_FILO_HORAS={dron:{},tuerca:{}};
// M1 v3 "formas claras" · figuras de Personajes (entrega 47, PNG a 1 punto por píxel, luz de M1 con el fuego a la izquierda).
// Rige cuando DBL_on() (doble.js: M1 en Mac por defecto, o ?doble=1). Prefijo V3_. Va después de arte-doble-m1.js.
// · Héroes con piezas de la entrega 48 (por ahora FACU): animados, con brazos por puntería y el arma sobre el agarre.
// · Héroes sin piezas todavía: pose fija (v3b) parados, corriendo o en el aire apuntando al frente. Agachado, apuntando arriba o abajo,
//   en vehículo o titilando por un golpe: el héroe de hoy al doble. Los sets animados (torso por puntería, piernas,
//   agachado y armas aparte) los entrega Personajes (entrega 48): V3_DATOS los toma en cuanto existan.
// · Chatarrero, granadero y escudo por piezas (entrega 48): drawSoldier. Prisionero atado (drawPrisoner) y dron
//   (drawDrone): pose fija de la entrega 47. Con destello de golpe, el de hoy.
// · Lienzos de 50 × 37 puntos (cuerpo en las columnas 9–36, pies en la fila 36); se dibujan a la mitad.
(function(){
if(typeof DOBLE==='undefined'||!DOBLE)return;
const V3D={"facu": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAEMklEQVR4AbyWXWgdRRiG36Z6UIKINFHUC5WqmIuCVSRV0BspClERtdobMRDwslBRivhTCxKpikJvjLWHWuyFRFSapqJSxPYiTQ+nPybFQjyx1cbUEqViLK1KUJ+F7zCZ7Nnd2d0YeDIz38/M+87uhrRpkX6u6rjun1YsxpGLYgQDSWLT8km9rXKlGzGR3bdeq30T41r7xtvy54ixOuZlkNsIQuJwRb2za29z6c6bwRInuYxgIEnD6PbVOnj0J3343PoIf37mlx+WQNIeoblgI2Zi98t3R68Mr43P8NzvenFbd0vYA0LFJtUHG7HNLrSd1/RFP+ryVX8uoFaftLLYEZMkyjST2whC4Hj9jOLYMTCiJOgtk9xG1rxS16n60tyYibKeSrARPlJAyOZHrlcrllVm5WJ19NEPNmcsSrARbhCGPn1XXU8+r3vuuj0WX9jrw+OCA28+KvrJmxnmRQk24h+4f+SQwI8P9/fKxc2bGTPk5vLOcxs5/sFr6pz8MtO5dz77sWpjtchYpoYcRcFG7HXY8MnJ6EnYq5V29vJb7o1KeHoYY2F7MS9KsBH3wMHaKW377PA8EApunc1HG9OqXHm1LUsdCxmJUzLx2xKBa3DZXzOCV7cMaf3AgaitzKfBhrmMIAIOTc2p+tWJVH6tdMqgDzi8TIKN8JcGTETfJefViu8eXyEX66E/DsvnGYOMcLgdwhwDtmasXrhULjcNjsuFGvoY42iVIw5xPRbLbMQ2+mLjKvXc1q7db/Xo4f7H5sGmT/R2yYWY1dNjEG+/4m8B9ayBc3yIQ6s4uTZ+5WHsWMNvi9b12vdyQeSew+c0sPNr0WNg6NzZi6Oe4V1jkaFoEfOLPcBPYcximY3YB3rfplGte3CFRo5OzROGQNuU8efTfwhMJGboIQfUu2b2vrBWJ/ZsanLw6ctkPFOZEvD0DPZwyWyEJtcMa1cYa0A8MHdBQJoZt75766x8eIKGW8s8yAgNPpgx+BbsIG742M5+GcTpbWVm/3//sw1Wtwtu6NlIaSp2sRQGG7FmBMXBpuAKQxwxgz4zz8j3w788htVxVhJWxxhshCZj+TVLFUf1/aqVLBhNGGZc/ELq/FjSupCRpI0nOlar46GX5N+y28N3AxZDvGGxrGMhI5PTc4qjr7dP1a3vidEX4v7J5LsBvybPupCRzhtXygUB3Cgj8ZX3PyVYs24zIZEDFjYyB39NLIRgI3ajCHUPmmkciYS6sbQ54o202rR8sJG0DePyjYlvxVPhEiCupmjsfzFSVGSW/sxGuElgU/+1IgaW53XhVZtqjBFegNUtSBQIZDLiH4xIHzRggNHqqTny+Q7BR1s2kGpiNc1AwUmqETvwjpvblYSvo++BLiVBve3NvCipRuyAk6fPKgmrs3Fo3zdKwurKGjMbmZmtKAlfUFItOb++6PpfAAAA//8FCIFxAAAABklEQVQDAETUWL52L3A/AAAAAElFTkSuQmCC", "jose": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAEHUlEQVR4AbyVX2hPYRjHH2Q3UuRfkVyohSiRVsSUC4obKZSbsXIhNyxcS4pp3MjFihYmkQuiUGQXVpvRzCJCxPwdK8MFiX1O+57evc7Z+cv6fX7P8z7v87zP8z3nd85GWsG/KRNn/PYpeGSu8kJCEBDVNS4elVtWLLcQDfu0YamtnvhzCAynffz/QW4hGu7Z++9y/7KIEX9tlhzILeR978sRsLL+rl3pHT2EqBn/taDcQtzBWrZMtyQkzq1TrAybSwjD0Pza7oWBgI6uz+ZSfeKV+ZDvojPcWBE/lxC3IQLctfyq+dOs5ckD23joiPk+a/LKFFNICM9HXcc382HIts4eq66cZ2d37TDfZ00Ozxi2DDIL0VXklcsAdcsnmc+Ein4T/h41CAD8ssgsRI15UzHk4gWV5tO4fZXSrKn1eYByLuxcYlwMCJNKcHIL8Xu33ntioDhiBLGtR68a4CMGW6aYzELcn0TDrY9Dhme4KD79GGvtXe2GjdovI5ZZCE1dMaxBPx38KGbOWmHcCe7ausO3g5Soc4KNHF+5hNBHQ6S5K3WTxxu0nn5o5Lv1+GWQWwjNXTFcZa52FA0f+ky4dfhlUUgIQyBG6GoTF8S0L6u9Mm0hIbx1wB9IzwvW3yM/Dj83yzqXEA2iRu6aO8DPTJCjfSzrOOL2iUNcHfHMQvwD51avMNjbeIrzbEPN7CEQ1D45gviY8T8NqGENnO9DHOLi7I3kKy0cRG57/TLbt35GQHfLDUJ2vrkpsB3tz82FIck539xk3V2dIQj61jc6qLl8sSsQFCwivjgD/C3NQzyTEAqgp/eLnbl5P4B1FO/efjXQkIh59KAzTEWUK+bk5uV259imkLatY03srHhtwN0T4UGDTiYhvHWoW1vfaY96xwWwZkgsMDzguzAAecOJcfOrGvvNhzso3Fz8TEIokBh8H54FNeIK39pfY4K4DfzFieH/z9lz1w0WbWseyEz+uLNkFsLxHCBYAwMCPriDMRwx1ZDHnRE8P7ztBLmg/DhLjsglRMWunTl1lInjTcfdrdB3H07EuIRJgw7DD7qpTGlC/G5zag4Y+FfZzeO5AcUYXiiW1hYS4l7hZ29+maitqbXaQaIGYVjiPDeAX5TcQlwRc6eauWgoYuuqphnsWb8wCKtOYoLgwJe/Hghl+uQSomHoxLBY0f3GjKEA//GrnmDr6ct3FiWGPAiSCnxlEoIAoB8CAB8YGvBdiA0nxs0t4qcWIgE0cwWwZlgslHF1OScriUIQAByMAMAXEoEAUDyN1blpcpNyhhXiN2JoHxokCaDmQluPwcFzdykJ8XuEGxmdWCFqsKhyjMWRtlftmtkWB2eoF35eYoXowBdv+ywO5STZSy33LY6k2rT7iUI+9ldYHGmbxNUTT3tGUt4fAAAA//9diyNRAAAABklEQVQDAO+XDb5ZVXSzAAAAAElFTkSuQmCC", "lauti": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAEVElEQVR4AbSYSWiVVxTHTy3WRVuoUEhbF11E2lq6aGOtravSbjuAhQ4IxZIgbSlRWqkLFcFh4bRwQEEURBBDVHBCXImIOMQXJzTCMwkKiUMICA6giOj7Xfw/rve9b/4S8vvOveeee8753/u9hGSclfjV8vb7z0JKTB+bqjQhCGhWKcrfLLaIrxQhanZo6KKF0JzWGY8VhYX4Td4avm4hY9V4mDe3EASAEp6Y32bTpv/YwNw3HrsQYsFNxuCRS4jfEAIGfv/K3h2ZYNiQzplfO7969/fKV4bNLESNIIDTfnhgwPpP9zmaNaQ1CSRGORiXRWYhcYXVtG8VL5/mZdtMQnSSnC6vEq/N4ZsjNvnLj+skzdmLCOViXAaphfiFW3ecMrHuwYT6GF/SnJgyGg9zpBLii1j83SSXA7tzzjSL48O37psPsWy+M3rjFWBcFolCJILGYdmhYfvpk/HWd33E2r74PJKl3Uddj/vW/G/ABN/VrX8ZOQFfWSQK0ckhgObDwud6Kgahn+YB/5SOzXb4dE9dEGLwlykmUQgFJWbv5SdMbeaMT235vA43Tvto/ejbtKG54lIJIbPEMJ615Wz9FvR64U9iz6ou43aAWD8n8yKkFkIRCgNjxKgh5lHQ/LIPJrrlxdW7zvJQHsZlkEmICtKEQAzwOWkGzYPiZZWrLJtZCB9QUANqjBuSTxaf1uVjbxSKyWMzCaEBFWHs09s932jch1g/hjG+KKLW8UPUPvyphSjR+a2/2tR/1tna41fqf0QxPvbOH+SzX2ZPeQmc/CIcPrrWfPC/PvGJAXuYA3VC8EOUn7VxPPJQGRyt/xHFuDI46tJUegbNhya5pWNdXXZvsL8Ooh7eHe/2HNp/yQlykyYPckC4hDD5UgvhXWfTZx1dtmTyeatWLjCN5PatBwZqEjH8MNAGRPliKqs7X7qxM3PeNPHva0MG3J5QHtnUQtggMT/M287Uzp456az/oHnwfYxpIEkMcWL6lvsWwg0KxclmEqJNvkUMtwOb1i8wFeKEq3vXm8DPvigx3BavH0z65j9CE9HBEphZiDb3bpxrf3eudDAG5iQFvzGawyckhhhgHZ9QHLXiUBw2sxA2idb3XrVmbNu+TSENVo2padkwkLjQFzcvJCQu8aMZfxpENcpePjfAGGheMM9CISEDN59aM9pnt1v7C8JmWmr/VpWPzw1oXsTmEuKfWkvb9yZohDUsvqk/L7TfFu1kavKH1i3WHvLXhrm+cwnhVB01Eap659zBerPyhTZslrkIY7POMwtBAEU4cWwS1WqfuxX2QVJ83vXUQmgC4gpp3Z1y7YaG+i81hBMjGhYLOFIJoXBYw71KtWZlWUcAVvGs9XavsF3LZ+FuQHENCzkciUJU7MiBDRZHWHug/5QlwR7lZ1yERCFKfvLEcYtDcbLX+iqWhGLLsKmFZC0WJ1prWXPGxScK0Xu/dNVuiyMsEherNfYoP+MiPAcAAP//xbTiggAAAAZJREFUAwD3EpF1+kQMhgAAAABJRU5ErkJggg==", "chatarrero": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAEl0lEQVR4AdyYXWiVdRzHvxkV3eRFq6yc1YjRC4HLaN6FhEkReFVGGgTNSIteiLAbbbUIw5hUo6BUaNNSA2le5OxlYXSxDZ1TM8aDurneJluEp4suQtLPH36H//77P895zjmPNwqf8/s9v//v7fucc7bHzdEl8q9uITc03PJ/Hi72/apZiC2fd8Fq8/P2tbyahLCUNeh9c6k+3d5TEcv3ay1WhE0VwsA0GIyAjoeulaYmNdn9sgYGhmawetVT8qHGoK/5RdmokDyD2veV3A5Hkz+cjb20LrxZB5JjemLTZuFjgdw8M8jLyywhNmDZrefkE2u4p3S7xpufdMTOB0d+1wPN92jna68IHwux3Hpjs4ScmT59GU33j18uH2KcAX77w9dgUkn73lBgPeymEauXWUJoaIPwfRgMxJa/8a0ODwxqa9eHUfzvh+9Taz1Cn+taiQqhGWJCiANx7GMrV6laqKMezMfWS6qQWGMbzh1FQFPTbQrp/65PRnjG9br160U9/a0ffr1UJaTaYVs++ViGX2tiTJB/VqtfiJBTp8YELNH27BoZXBsxQXZWhK1aCB8H+HLH9vLyaYsg6K8z0zp+/Tkd/+J94ZP7bkcHRvRxTgEvuYXwMTCYyxJ5xJDreOkFZy6GCBpXFOIvTwH4McQQA5YMIT7v2N8CxHNtFr8oMoWwsA06ved5HRneF304RAywYBb04hxbNKlCTAQPh/yWfqt/jj7Y9vWMB8P772pw1y2LW91e1OTBJRf8kirEn/NRV5eGDw7N4um17S7Gb/hFC6+T0bFhhXwsjqUvYrFFkirEPgL2KMKyadiCLHZH8wKNjp6YAXHDcosWkyqEwSYG32ARsDve29aiDffNB8doMqGQQyNT8rFeRYrJFMJAxBhcsxD2q739mAtLn5yBCwYvCCfEY83Wnh4ZxIoSU1EIwwwTFIrhfN2PJQFnMRqbGsVPtr6+/YIkSZwgaosQU5UQhobsLl0lIM6yu7asVIy339moz3bucGIQxCNNKAZBeWBWSC4hYXOahHedGCTJuGJ0d3cLHnxkmRBsYnh3eIikNi/sE+ZmCqEA/KKDnUu0qe1uR8v8/2T4OTE/Gf1FBucmBkFc2/cGO7dhroyB4UEZxMiNkSrEF9D7+qLywqs7v9HnfSOOw79dIYPmpVJJ7237OQpnIdQAHzPeGePs9FkZi+9tlUGM/BhRIb4IipZvPFRe2BbHcubDIHhuzYvq3NxVhlgM++HBu+Lj94z51IXxqJBYohVyBlzPu/Fq+RDjjAdHu7tY4uRhOQf8NDjPIlYXFUJiWiPOeMdsMa5j2B32z6ihlhj9sYDvQ6xaUoXEGrEEsFB4Pvnnv2HIXSOI/AWNNwlWPL7E/Z+dPi6hoJfcQmwwS4WzTQR3lTMs4IeMjU8IMcStJ3695BJS60DEAEInfo3/abXW3qHwikLCQSwVEja1a2qBa2qGhk4Kdu3+gVAZyykHanAyhdiAV9cuVSWYbfn4Ps88eqeyIDetlrM8ZAqxBiNHT6gSlhuzew8cURaxmmpjuYR8/9OYKpE1eOqfK5VFVm3es/MAAAD//2cpxzQAAAAGSURBVAMAI1sjqAKo9lQAAAAASUVORK5CYII=", "chatarrero-izq": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAElklEQVR4AdyWX2jVZRjHn4rKrrzolKuc1rDRHyJX0ryLCBMi8KqMVAqakRL9IcIrzViEYSTZKMg/4KalBpG7qEllGF1sK+emGYcf061VNnERnqAuQqzPD76/Xt/z/n7nrPPupsFnz/M+7/M+z/P9vedsv0vtf/Iz40LmlOZfqIdGn+eMCdHw9Q443Xy/7owIYSg1Gtm12rbt7imkbXG70s09mwXrcKIL8Qe58/Fttnrlqoybp3qtv38wY7L7edu46A/rfOBqkyBq5JGnKaoQmtPo0c1bDNoX3pDaw8lxw2evZ7QJcxHHktMXrYsW6uHnRBWi4ntfesFgYPjn1N7beofhs79qwSQmY7z1MYOPKguymOssvfG8ubAXEhNNiIqfmfrhEprlfTdCN0K+CzWA2MHxy8yFmPbwRRQhEkFR+f53Q9+THV1vW4ij/QMGqqE6rF1CItiPIkTFsUDhh1estOnCOZ2Xz9qFeIgoQihMMyxPct369dbSclMVhz7vMxHaRzjnqaN6+PUQTQgDACLcxtvfe9eEG4/tRxPiDxYavuOpNSbIP3VqzAC/UaIJ0Ufh9c7OdKZfz0zZiQ/eshPXnjd8BKQbOb8Q9OGe3UYdyEnLDUcTQgcNIDH23DOEa+KKIJmPqGBdD1GF0FBisE3HfzMgjjgf4sBNYEPDh2Lk+kQXQgNEyOLngQAI/fMcGfrUgDqAIGweMyKEpvXAUAdeWWJbv5ll99xWyl4keancuvMTA96c3ZdJzoSILgQBNLp74TUmOjcsNxfFscte/syGvh20J9ZuTC2+yztdXZSrSVQhrgi3c7k8ai63tM7LthHDq0ktOMBHFBsimpA5pfkX1ODI8FlzKScT5rNh0VwTBzrashtDGKiWbJEIcqII0U3s6OkxwesGDUJDES8nJ/8R9y/EPu49hEkfAg7DC9ZFNCzEFZEkifX1HUzhr1FzS3M6lHs78td9VTHQcK6IeofXWWxQCMPVC0W4BUToHxsidu3dY6++tsn2bV8RBJGc3V+50gC/EaqEIGA6BXlJ5BYkggHvf3CpdXd3pyTJuIVQD92QLHFmcCFWiyohOjC7NNv6hwYyWAtuQJDPDQAiWCfl702wLqJt7l8mNnfcbsI9I1FuzPdzhZybOmeL72rPYC24AcFNqGilUjGfN3Z+ZyHI49zRny430VqaZe/3DadIHJY8QBA2RJUQvmihRDfG03fhDEiob9/c0mXi6TXPmvbdmvjLNh3JREkclj2RJ6ZKCAcYqghy8tA59puuuwqT/hXTDfLiSA4b7LsQYw/wQ+TtBYWECrgxirlojxg+T40B8YVuUOuQ5Qxn2aNWCPZC/CchoULEGAKWP3KfzWu+PoXhEMG+z+Qvf/ohI58aULVZEIgmRI0RMTY+EWypJ8wmPjZPDHuqiV+LKELyGk78eNoYlKGh1jCh/bzafm7DQvxG+/Z/aYODJ1MQQUNyAD8EeT5uXtFZ5TUkRA2efOhWK0LNXKuzL65dYrXgnPLxQzQkRAV7D49YEcoL2eFjo1aL0Dk/FkXI2d+vsCL8pu76i6/HrBZufp7/NwAAAP//61TW3QAAAAZJREFUAwDk4SGoE805rwAAAABJRU5ErkJggg==", "soldado": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAD9klEQVR4AdSUX2hOcRjHH4qSCyl/oneRmH+lLcTlkHJBJCIiNSsXKxfSpCZSIuKGouXGvzCJ7WYWmisx2mtlba+ZaW9bTC1cuHDB+zl55nmPc87Ov7WsPnue33Oe5/f7ft/zZ7wk/Js5bc6vKCQ8znc8kREM+O7scyHOjM9WReXYRlTQ/WPrZUHZKqk9dykUnK6z5GkR24gVsHdGt6zovSwTm49Jti0biJ1LM09sZHYm4+hpz/U7say8TIJwmkbhX2Ij/fl8kaz/9o7g4trn+fJy+lYH1mNB4juC6HfZF9J4s+4f6iorpK79nlPXnP7RILGRmoZv/roOVv+9ZvNCNe0vV2IjBU3O53fT7ipxU7VsmwB1IpAzkzapGLGiOt62ixe2ZzTy2EY+ffk4DkG8H8TOggEiLFm6TMCds7Z9rNMithEvASqSCPQQLWpcfwh60iCREcQA4pT3hS+YV641RDNDTJNERvjywPR5C2X7gcMjkqZw916JjLg3G8t1LCPcBVDhgz1dUn/5rCfduU5RtN/Oai1pjGzELeLxhZ3OI+X3eLU9bRTFinXvY6/FySMZ0cPvHK0QFX6lq0Q2rF4UeLb22veIAd2PPCmRjLgP00fm4rUHziVd24h4Hr2W5gYBvUadobTMRDKin80dp1rk4s5Zku/NoUXxjYjGDOgMhqgzlIaZSEY4VKm+PaCpVO/dIojUd8FG/QgcOlojQB9mII4ZTMPw4X+SWEa4MwhiDwTpo4VQP+gFrjMLzPK48Q5xDYEjQR/YPtahjLiHWDOMGOAOsM5ms5ItcPf2LbFQU+jDDDCr1NTWcmlESuaVCNhG9AQaoQHs0Kvza+Ts/qVSnvlZBD25zg4Bcgs1xRp0C7p6/boodt7mfT19ArZG7mvEGnh4ZPmw6KrzzXKrKStt+QlF8HhwAOzavU+Onzg1DDWFQxVqPKZw5uRJaWp65FC5Z4+2hIrM+xqxO2w+/bpINCYQrpSv3SSZuaVChJ6eD44gFaZ9RMQr9gzy+ps3BMgBgWGg19cIG9Bg0RqCqCMeyKPAIwXM2DvPWtGzdD1S9DXCIJtZqIWh5XmrWOwMP4LXHbHnkNuZMHmgEbsBvxwghLrfneCTql8iv8i8Eke0ztoY2ogdIkewF4hXcZnShQIrK9YxItSBBRHI0yCUEe6EHobQILSPmM91EWSgPy+Y0X3SNOAcUPgXyggHWwpzMmnqlCKoaQ+5G2sGQ+DuSbIOZUQP4HBg/WPoq1ioecFdUVpbnhS16F5FxZiLUEY4EFaWTpYg6AGrpXLjYvGDPnc/tTiEMqIb9w4MSRDaZ2PDszfih+1LmkcyMvh9ogThJSZqv9ceYWq/AQAA//+zTLEGAAAABklEQVQDAL77jAf7DIwSAAAAAElFTkSuQmCC", "soldado-izq": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAD/ElEQVR4AbSWW4iNURTHlykiNVIuLzORGLeaZop4FB48uCVKLhMN5UFJ0pQakRJRXihMXsalCUXjZQiNJ7c0xxTGwRiZTC4l48GDB/x21pk133yX852zv6nfWWvvvda3//+z9/maCsnob+qkaX/SUK6MTIxgIK2wUnrsHt6NqKBH57dL88kzicyqWySAKO0lT4t3Iypg8Meg5LpykYy5c1AW9J2VhilvtaWsmJmRygmVUldfFwmqu/OfCLJxS4OL5XxkZiTpRKzotkutdlhSnpmRJDVPJq8TaP0yM6m0qPXMjNT+HJCWxiVy63KLtHRfL+SMLW9yj+X46sqixMYVeTUy7K1z45XInt1De9t8aNZlTe2DLpbz4dWIClm1eafsrF3vCOaMLfrq1d5SYyZGrJiXL7olDFvjI8/ESM8/8Spu3vxaAcZEIAet43fC+PO3D6OIpeDViApBGCItiNOx5kRfeDWCKGsGQ8q7f2+nsJw5eoD+UvFuxArZsGu/JDF5xmzhbQe2N22eqZG0Ysqp927EfrNv8z2iXDt7QsL42vu6oJ9eKEykSLwaCYroun9LlLunNo64ZlwrvXpWc/A5di0q92ZEN1dhGhHL5udeVxNGsGLxHDdHPbXAhD6PvBi8GNFNEaNXqfNOuwBXx87rOhGBp1tvFq4f41Ip24gx4QQhpL8vLxgArhRzSdBDDT3EtK/jEUYQBjwsCa3TbxwxgJh9B5oElu9tcz9y/a3YSN3uhrVJ2xS17owgSNEuHcdFarnTXCE1gDgMsAbkUbDO1aKXnN60J0EfVCCURKmeUS2g47jY1NxcuEKIUMH05HI5yf3natsVseg8dZwQvcBY9RAV5pNwJ2KLPvZ+FLBzNr9w8aIodh7zVmy+56Uoto7cztdX/RbLiR3zBahTijFUkfYoG7dulY6O247jR44I/RA0z1g5dPioKJs2b3NfFGtcy67+0WKpmTRWrnTkhpmzhjQPRnciCCkGbb52+ZKAjjUiTkGkosaJvb3vpX7pKkfV9BoXtY645tizYcYwqc+Pi85IXIFdw6wda87Rk3O9gDwNGAJ6MEMM2ytsjlpIZYQGHmZhTrGnoXPEzodPxcJcMdh9yON6UhsJe1hwE95AcejrNvgseyqcMgRrosZejPBwzEAwX7hkmVTVzHboGiYxEwY1peDNiG6uZvg2MTHwqd8t9eeH/l1nAjNxUAM8h5iEVyNsqlgTQRGYBebHTZwgFuZYszCXhDcjGLCbPe28J5yCYtds/uv7D7GwxrOAvFi8GNFNG1fOlSisIOphYc14iYMasL1RuRcj+vD2B88lCq2xsW/gu8Rha5Nyr0a+/hwjUYQJiarV+bCeqLm/AAAA//9Od4qyAAAABklEQVQDALi+iQfVQWigAAAAAElFTkSuQmCC", "prisionero": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAD8UlEQVR4AcSWW4hOaxjHnz3tZu/M1D609559oVzQIGbI+VgyUcrhgiQkIm4cwoVDcUkpSm7IuYwm5RJFI8cimotvUL5oPtM4DHIIF6Tot+qZHss6vO9aa/jqt573fd7nfZ7nv961vu+rkgI+df/0+6JoOp1j1RdniQHWscDYh9xCXIoSA1GNJflZg6h9YV9mIRQAEp5cP0yahv8VgA/ObZ8QzPETA/ixUdzcs0h0nbGNUb/1hceZhNjENLyt+bZUnjwPoHFYvf9yMMfPHChu9zJPIywqLt5biDbCKdT8+lrm7Tgjz169D6AIjQNjhTmExWgu4v7s2xcj909tEh3jGLuhWbpfPvqFcRLeQpKSpa0hhphwYzSPX214zDyNXEL+/7tWLJLx86arS6LwSZdLiE8hG2sfKfw8PlhLlM+uh8fOQigOmqB1+gCZcnyBN8vPzQ1SkMs+YidKJemoqZaqEUPFirAxwcaYi5MQisbs71W3qwiaSBWiIuoW1ojl8IzT0thcTqRl1iEJwz4aBCnwkypEC3af/CCWvYsbZNyIxki2tlwRoM+Lu1ZjeuB3QW+OOtcsbZCJ40dJ/4H1MnrKlsCtdYOJwyVVCDnSkt5oKwkQCzSv8LyX7rQJ4GM9Sgz+PDgJoQBigLEv/Qc1fbdFxRRxGiR3FkIwqJh1J9p7TkEfMdbT4OSAkypKBDW9hbDJiqEhfHE0VX8UWNk4SbZuPiLcAGg5sCx4LxasOpr5vbA1MwkhAWIUxMQxe/4ogbVjpkrrp9+EU0AEAoBcQC5sVpyF8E0Tx9XdU4MGaTIMdx/mXLsuCFiydKEgQBvHQlYBus9JCAJ0g7UIuHVpp/w+cprQILCOVVjHBwjQr9e4nMRlIVWIFqRp7jZFsPC4tp88vF/+BtatjzliFOZKESehuVKFaKCDjQxBVNRCkSLI7y2Ek9h3rJ290qe2zzfg5Bcaa0GMYv1Fjr2F2OIdHRWx2LWoMe8I/qJPg5ypQigKkzdeJL4HPZUex08epArhZQf+JA74LIIAhNH3gwedAnX//ieA72eRKiSpsXul5wIHD5wVF5Jy5V1zFsKPGmhBTqW1rVt80L29YVOF0HBUYR43/A31f4gFn+7BP3f6EIGNK6ax1GtUuWSmMYvLnh8d4yQk3JQ9DbvWXn5rp8K8XOkKfJXOJ6KnovuDhYIumYQUVLvQNN5C9G7y/OfpRPPkyWH3egmxxXlswtjEOibm9Pm7ArsPXVB3YG2+wJHj4ixEi46ur5EktBe+HBgvnzlY4mBd8zLOg7MQLVJ5+lqS0Di1pXKnxKExRVhvIb5FfUT75rbx3kJevKuWJGxyxj6xxGflKwAAAP//2pv9agAAAAZJREFUAwBpzr5mteov9gAAAABJRU5ErkJggg==", "prisionero-izq": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAlCAYAAAAA7LqSAAAEAElEQVR4AcSWSWhUWRSGTwdJN0bogW7TC6EbbNJjQmNrz4tgsKGhh4XQBHvARtGNA+jCYeFWEBTEjeIMKkFwJSgoiiMoQhYVFSzUlCGoUTGKA0QEzXfhL67PuvXue/WiRb53zj333nPO/+57lWqyjJ/W9z96BmzDAn49WCO0TmOsYo3YKCEUE7WKMReKh+b89TFr/PW1/FQhySJn1/3t8hCX7wKJC/MKHVz1o3V9/a6DOCjWMm7YLSMGbpDjkiqEnPUaZj6JGlKzCzYet8r1Ww4JUuzD9yY4gcqhvRrH2lQhQ3euvfHdkt3VfO9MmmSX9i5zY3znjF7UgCwi1OzodPVPggjcvPvQ4Mz5q8bJAHHlwI8lVYifSAKIyZclBgjHPh4ZwbwyMgm5NzhotcjbLY+VT9487MskxH/E2AzJWJ7HgjyNEiVEjwvFaLxpylfW39Jsu0olQg7WSMScgzPtQOfH1rmzOxPd++eaPuQCjdNslBCS0Cj2VRMrJlpIjADEwtZf91nP71teomN32erBvtZZLeZjo58YMZmE0ORoXpvWucImf9pmP/0w1RbObidUhaLJ/ztH1yxw8yt7Thh8P6XDarH+n3Yb2vPoBdiouvghmkITeeK+CJovne814L1iLJT7TG/JQONaNkYE+zILUeLkqfgiSCwmf9YlN5OlDsRuyiyExCqQFMOd5w4D69LQ48U69ize1Ydryu8GkZdcQsitYojpnr/dvS89m/43moGVy7fZvI6frat5xMGeENwA9jCvvPhZyC2EIn5RxABi+AI48uRNW/TtdPvjr6kOmg1BHkHePDQkhIJ+A/iI+W/2LEPQn6dOV0/o5Nrp7hsOkUl4v0JQI4aGhfhFaIaxHjd86N/7r731zQxDIBDDinPHVjuRxJMoZzKeHBcmhNPwk9M8DcKdiV/YlUvlKqzzx/j6n8RpMY8F/BgxhQkxs+C3DY3S0FhSqBC/0bPD4144AX+Ou894/ITx5kNsw46+4GPGfIjChegR46UPFVW8v79iPornsYULydOE9nAa8rGMuTHAuB6vVUjrBxMNLl8eMKBRmkbAJ0/N+BHJiw7M1WNMhWzedMBiuFi6ZVCv0bS5MRVypHfIssBpqGF+soDGaXZMhSydO8Nm/vKlo73tbdeLmmXsw2ToEdIe1oRoCk28zjiN+8T0UrgQ3VVOozJw3fVQrgxaX/m+83VJjjkd5rQfPwuFC8lSvMi1hQrJezclqJFTKUxIUsTaLYdt36ELjuRjpMaJJ9FcMp/iIVuIEBWd89vnFoIGeIGxMK2txerBGuXFT6MQISpSKg9YCK2RrdwYtnpoXawtVEiRjcUK0LpChdx+0GwhVFA2tE5xrYu1zwEAAP//GTMq1QAAAAZJREFUAwBZ+LxmVxEs9wAAAABJRU5ErkJggg==", "dron": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACoAAAAfCAYAAACRdF9FAAAClElEQVR4AeyVP6iNYRzHf6TYLLfrDkIGDHek/J1QTGcwoRgtwsBosSh3tdguA5NionQ3LE4nIoNBsZEyykSft75v3/P0vOd9n/e83VJufe7zfX5/v+/bOZ2N8Y/8TRndtrDzTx/anrXPTHp8bm00TXhRm57VOytXMrcyqmEvVkZx5tzZYlioGWihWJ+Z9DBHMyqj33582UDw5I2n8fjho2LoB2Y4xKDPTHqYRT9nZRShABq4C+6ge3qS48lzkEvrdScHunNyF36vjZIkAWhfyh08lmryOdI6v6s+jeEBlOecMkrAOXD0SKwnvjvVWaN6mjcvX8V6gjntRjtZo17AG7334H44uZjy7ybPAnRPz6Ze35nTrUZpGo8ncXB5MThBMXTK3dXnAWlcd+9NZ5JropNRmlnOOSQlM1uN3jr2Kz4/uRNLH1drTm35UGniJTBDvWin7QW0Gm0bsPZ1c3SBOa8/fQ9AO7mY59GNRvXtO317EtfPH6oW7F/eFUAjYDD9sjTdqaUH3BhaOe2kJqXRaFrYdNeX5NKFizHavilGK9dqiCmf68dkLp6LzTSqJ9RbzQ14OxkHVLmrl6vD/5EDj6FlssvbpH6mUQrc7N7dC4Rqbp7YWv8gEFx6/zMcYvrBOL7jN9cpupqkqdUoRTK778paYJbPqd4IZrtweM8io2pKTNLUySiFqVliMotuw2tLTTK7s1GK3ayWYQDI5yAH5OgBtGahu1BklIG+QEuJywxaeMxrfYZq285iowxkEaAxAGg3Jk0OyNMD6FJ6GdUSXyozGARqFEN7LfdSuhptnIsBoMCNSZMD8vMwt1EtlxkMAnHF0PMymFGMuDHX5OZlUKOYwSCgh2Rwo0Oa81n/jfrbGEL/BQAA//+1Fe7MAAAABklEQVQDADwu810UB9iqAAAAAElFTkSuQmCC", "dron-izq": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACoAAAAfCAYAAACRdF9FAAAClElEQVR4AeyVP6iNYRzHf6TYLLfrDkIGDHek/J1QTGcwoRgtwsBosSh3tdguA5NionQ3LE4nIoNBsZEyykSft75v3/P0vOd9n/e83VJufe7zfX5/v+/bOZ2N8Y/8TRndtrDzTx/anrXPTHp8bm00TXhRm57VOytXMrcyqmEvVkZx5tzZYlioGWihWJ+Z9DBHMyqj33582UDw5I2n8fjho2LoB2Y4xKDPTHqYRT9nZRShABq4C+6ge3qS48lzkEvrdScHunNyF36vjZIkAWhfyh08lmryOdI6v6s+jeEBlOecMkrAOXD0SKwnvjvVWaN6mjcvX8V6gjntRjtZo17AG7334H44uZjy7ybPAnRPz6Ze35nTrUZpGo8ncXB5MThBMXTK3dXnAWlcd+9NZ5JropNRmlnOOSQlM1uN3jr2Kz4/uRNLH1drTm35UGniJTBDvWin7QW0Gm0bsPZ1c3SBOa8/fQ9AO7mY59GNRvXtO317EtfPH6oW7F/eFUAjYDD9sjTdqaUH3BhaOe2kJqXRaFrYdNeX5NKFizHavilGK9dqiCmf68dkLp6LzTSqJ9RbzQ14OxkHVLmrl6vD/5EDj6FlssvbpH6mUQrc7N7dC4Rqbp7YWv8gEFx6/zMcYvrBOL7jN9cpupqkqdUoRTK778paYJbPqd4IZrtweM8io2pKTNLUySiFqVliMotuw2tLTTK7s1GK3ayWYQDI5yAH5OgBtGahu1BklIG+QEuJywxaeMxrfYZq285iowxkEaAxAGg3Jk0OyNMD6FJ6GdUSXyozGARqFEN7LfdSuhptnIsBoMCNSZMD8vMwt1EtlxkMAnHF0PMymFGMuDHX5OZlUKOYwSCgh2Rwo0Oa81n/jfrbGEL/BQAA//+1Fe7MAAAABklEQVQDADwu810UB9iqAAAAAElFTkSuQmCC"};
const img={};for(const n in V3D){const i=new Image();i.src=V3D[n];img[n]=i;}
const pon=(n,x,y)=>{const i=img[n];if(!i||!i.complete||!i.naturalWidth)return false;ctx.drawImage(i,q(x),q(y),i.naturalWidth/2,i.naturalHeight/2);return true;};
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
// ---------- héroes por piezas (entrega 48: V3_DATOS en m1-v3-heroes-datos.js). Orden: piernas (o agachado), torso con el
// brazo de atrás, el arma girada sobre el agarre y la mano de adelante encima. Las piezas -izq traen la luz rehecha.
const V3P={};
if(typeof V3_DATOS!=='undefined')for(const n in V3_DATOS){const m={};for(const k in V3_DATOS[n].img){const i=new Image();i.src=V3_DATOS[n].img[k];m[k]=i;}V3P[n]=m;}
const nombreDe=ci=>(CHARS[ci]||CHARS[0]).name.toLowerCase();
const porPiezas=p=>enM1()&&!!V3P[nombreDe(p.ci)];
const lista=i=>i&&i.complete&&i.naturalWidth;
// las marcas de Personajes en el set del héroe, para boca-arma.js (Mecánicas): agarre, largo y alto del caño
try{const cs1=charSet,aum=new WeakMap();charSet=function(ci,k){const s=cs1.apply(this,arguments);
  const D=typeof V3_DATOS!=='undefined'&&V3_DATOS[nombreDe(ci)];if(!D||!s||!enM1())return s;
  let a=aum.get(s);if(!a){const dy=s.dy||0,I=D.info,mano={};for(const k in I.mano)mano[k]={x:I.mano[k].x,y:I.mano[k].y-(k==='crouch'?0:dy)}; // boca-arma.js suma set.dy (salvo agachado)
    const boca={},alto={};for(const w in I.armas){boca[w]=I.armas[w].largo;alto[w]=I.armas[w].alto;}
    a=Object.assign(Object.create(s),{mano,boca,alto});aum.set(s,a);}
  return a;};}catch(e){}
// correr (json.correr): el rebote por cuadro reemplaza RUN_BOB y el torso va 0,5 adelante; en rigPose, así el dibujo
// y boca-arma.js (la bala) usan la misma pose
try{const rp0=rigPose;rigPose=function(o){const r=rp0.apply(this,arguments);
  if(o&&o.ci!==undefined&&typeof players!=='undefined'&&players.includes(o)&&porPiezas(o)&&/^r[0-5]$/.test(r.leg)){
    const C=V3_DATOS[nombreDe(o.ci)].info.correr;if(C){const n=+r.leg[1];r.uy=(C.uy?C.uy[n]:RUN_BOB[n])+(r.hop||0);r.ux+=(C.ux||0)*(o.face||1);}}
  return r;};}catch(e){}
function V3_heroe(p){
  const n=nombreDe(p.ci),M=V3P[n],I=V3_DATOS[n].info;
  const ALT={'up-up':'up-arriba','up-down':'up-abajo','mano-up':'mano-arriba','mano-down':'mano-abajo','mano-up-pistola':'mano-arriba-pistola','mano-down-pistola':'mano-abajo-pistola'};
  const pon=(k,lado,x,y)=>{const i=M[k+'-'+lado]||M[(ALT[k]||k)+'-'+lado];if(!lista(i))return false;ctx.drawImage(i,q(x),q(y),i.naturalWidth/2,i.naturalHeight/2);return true;};
  const lado=f=>f===0?'der':'izq',x0=f=>p.x+(f===0?I.derecha[0]:I.izquierda[0]),y0=p.y+I.derecha[1];
  const f=p.face>0?0:1,w=p.weapon,arma=I.armas[w],sin=!!p.sinArma;
  let gx,gy;
  if(p.crouch){gx=-p.face*(p.rec||0)*0.35;gy=0;if(!pon('crouch',lado(f),x0(f)+gx,y0))return false;}
  else{const pose=rigPose(p);if(p.aim==='up'){pose.ux=p.lean;pose.uy+=Math.min(1,Math.round((p.rec||0)*0.4));}
    const lf=pose.lf??f;if(!pon('lo-'+pose.leg,lado(lf),x0(lf),y0+(pose.hop||0)))return false;
    gx=pose.ux;gy=pose.uy;
    const dir=sin?'sinArma':p.aim==='up'?'up':p.aim==='down'?'down':'f';
    if(!pon('up-'+dir,lado(f),x0(f)+gx,y0+gy))return false;}
  if(sin)return true;
  // el arma, girada sobre el agarre (BOCA_pivote, la misma cuenta que la bala)
  const pv=BOCA_pivote(p,gx,gy);ctx.save();ctx.translate(q(pv.x),q(pv.y));if(p.face<0)ctx.scale(-1,1);
  ctx.rotate(p.aim==='up'&&!p.crouch?-Math.PI/2:p.aim==='down'&&!p.crouch?Math.PI/2:0);ctx.translate(-q(p.rec||0),0);
  const ai=arma&&M['arma-'+w];
  if(lista(ai))ctx.drawImage(ai,-arma.agarre[0]/2,-arma.agarre[1]/2,ai.naturalWidth/2,ai.naturalHeight/2);
  else drawGunShape(w,p.fireCd<4); // el arpón (y lo que no tenga dibujo) como hoy
  ctx.restore();
  // la mano de adelante, encima del arma
  const mk=p.crouch?'crouch':p.aim==='up'?'up':p.aim==='down'?'down':'f',pist=arma&&arma.manos==='mano-*-pistola'?'-pistola':'';
  pon('mano-'+mk+pist,lado(f),x0(f)+gx,y0+(p.crouch?0:gy));
  return true;}
const dpP=drawPlayer;drawPlayer=function(){const p=P;
  if(!porPiezas(p)||p.dead||p.ride)return dpP.apply(this,arguments);
  const blink=p.inv>2&&(T>>2)%2;
  if(!blink&&!V3_heroe(p))return dpP.apply(this,arguments);
  if(p.shield>0)aroPix(p.x+4,(p.crouch?p.y+3:p.y)+(p.crouch?7:9),11,p.crouch?11:13,escudoTono(p));};
const dp0=drawPlayer;drawPlayer=function(){const p=P;
  if(porPiezas(p)||!enM1()||p.dead||p.ride||p.crouch||p.aim!=='f'||p.sinArma||(p.inv>2&&(T>>2)%2))return dp0.apply(this,arguments);
  const n=(CHARS[p.ci]||CHARS[0]).name.toLowerCase();if(!img[n])return dp0.apply(this,arguments);
  const rx=-p.face*(p.rec||0)*0.35; // retroceso: el cuerpo acompaña un poco, como hoy
  let ok;if(p.face<0){ctx.save();ctx.translate(q(p.x+4)*2,0);ctx.scale(-1,1);ok=pon(n,p.x-7.5-rx,p.y-0.5);ctx.restore();}
  else ok=pon(n,p.x-7.5+rx,p.y-0.5);
  if(!ok)return dp0.apply(this,arguments);
  if(p.shield>0)aroPix(p.x+4,p.y+9,11,13,escudoTono(p));};
// la bala del héroe en pose fija sale de la boca del dibujo (FACU medido: 12 adelante del centro, 10 abajo; Mecánicas)
const v3Fijo=p=>!porPiezas(p)&&enM1()&&!p.dead&&!p.ride&&!p.crouch&&p.aim==='f'&&!p.sinArma&&!!img[(CHARS[p.ci]||CHARS[0]).name.toLowerCase()];
if(typeof BOCA_salida==='function'){const bs0=BOCA_salida;BOCA_salida=function(p,w){if(!v3Fijo(p))return bs0.apply(this,arguments);
  const px=p.x+4+p.face*4,py=p.y+10,L=8.5-(p.rec||0);return{x:px+p.face*L,y:py,dx:p.face,dy:0,px,py};};}
// ---------- enemigos por piezas (entrega 48: V3_ENEM en m1-v3-enemigos-datos.js). Mismo lienzo que los héroes.
// · chatarrero (soldier) y escudo (shield): lo, up, el caño (arma-r*, según raise) o el arma de armados.js en la mano, y
//   mano-r* encima; el escudo, además, la puerta (PI_escudo) y mano-puerta encima de la puerta.
// · granadero: brazo-atras (o tirar-arriba), lo, up y el brazo de tirar encima (quieto, atrás o adelante).
const V3E={};
if(typeof V3_ENEM!=='undefined')for(const n in V3_ENEM){const m={};for(const k in V3_ENEM[n].img){const i=new Image();i.src=V3_ENEM[n].img[k];m[k]=i;}V3E[n]=m;}
// la punta del caño de cada arma-r* (el último punto dibujado, a la derecha), para el aviso rojo antes de tirar
const punta=new WeakMap();
// la punta del caño de arma-r* (el punto dibujado más lejos en la dirección del caño, girado ang grados), para el aviso rojo
const puntaDe=(i,ang,izq)=>{let r=punta.get(i);if(r)return r;const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
  const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data,A=ang*Math.PI/180,ux=Math.cos(A)*(izq?-1:1),uy=Math.sin(A);
  let best=-1e9;r={x:0,y:0};for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>0){const v=(x+0.5)*ux+(y+0.5)*uy;if(v>best){best=v;r={x:x+0.5,y:y+0.5};}}
  punta.set(i,r);return r;};
// la silueta en blanco de una pieza, para el destello (sflash) de la puerta
const blanca=new WeakMap();
const blancaDe=i=>{let c=blanca.get(i);if(c)return c;c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
  const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);blanca.set(i,c);return c;};
// con MOVIMIENTO REDUCIDO, el golpe en la puerta es un tinte fijo (no la silueta blanca), el mismo tiempo
const tenida=new WeakMap();
const tenidaDe=i=>{let c=tenida.get(i);if(c)return c;c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
  const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,236,214,0.45)';g.fillRect(0,0,c.width,c.height);tenida.set(i,c);return c;};
const nombreE=e=>e.endo?'endo':e.type==='grenadier'?'granadero':e.type==='shield'?'escudo':'chatarrero';
// la pose del enemigo por piezas: la misma para el dibujo y para la bala (V3_bocaEnemigo)
const poseE=(e,I)=>{const pose=rigPose(e,e.ph);
  if(/^r[0-5]$/.test(pose.leg)&&I.correr){const k=+pose.leg[1];pose.uy=I.correr.uy[k]+(pose.hop||0);pose.ux+=(I.correr.ux||0)*(e.face||1);}return pose;};
// la pieza del caño (Dirección y Mecánicas, 14 dic): sigue el ángulo de la bala que sale de verdad, después de los topes
// de cada arma (tiro común y ametralladora: vy ±0,9; escopeta: el perdigón del medio; cohete: vy ±0,3 a 0,6; fuego: 0),
// no la posición del jugador. Se usa la pieza del json más cercana (0° y −22° cubren el tiro común, que no pasa de ~23°).
// Caminando, el caño abajo (r0).
const anguloBala=e=>{if(typeof P==='undefined'||!P)return 0;const ex=e.x+e.w/2,d=Math.abs(P.x+4-ex),sy=e.y+9,ty=P.y+(P.crouch?11:8);let vx,vy;
  switch(e.arma){
  case 'shotgun':{const a=Math.atan2(clamp(ty-sy,-20,20),Math.max(20,d));vx=Math.cos(a);vy=Math.sin(a);break;}
  case 'rocket':vx=0.6;vy=clamp((ty-(e.y+7))/Math.max(60,d),-0.3,0.3);break;
  case 'flame':vx=3;vy=0;break;
  default:{const sp=e.arma==='heavy'?2.4:2.1,tt=Math.max(1,d/sp);vx=sp;vy=clamp((ty-sy)/tt,-0.9,0.9);}}
  return Math.max(0,-Math.atan2(vy,vx)*180/Math.PI);};
const alturaE=e=>{if(e.state!=='aim'&&!(e.post>0))return 'r0';const D=V3_ENEM[nombreE(e)];if(!D)return 'r0';
  const a=anguloBala(e),M=V3E[nombreE(e)];let best='r0',bd=1e9;
  for(const k in D.info.mano){const g=D.info.mano[k].ang;if(g===undefined||!lista(M['arma-'+k+'-der']))continue;const dd=Math.abs(-g-a);if(dd<bd){bd=dd;best=k;}}
  return best;};
// la tuerca del granadero sale de la mano adelantada del cuadro "adelante" (json: mano.suelta, desde e.x+4 y e.y)
function V3_tuercaSalida(e){
  if(!enM1()||e.type!=='grenadier'||!V3E.granadero)return null;const I=V3_ENEM.granadero.info,s=I.mano&&I.mano.suelta;if(!s)return null;
  const pose=poseE(e,I);return{x:e.x+4+pose.ux+e.face*s.x,y:e.y+pose.uy+s.y};}
window.V3_tuercaSalida=V3_tuercaSalida;
// la boca de las armas de armados.js, en el dibujo de ARM_dibArma (sin girar): adelante del agarre y alto
const BOCA_ARM={heavy:[13,1],shotgun:[11,0.5],flame:[11.5,0.5],rocket:[10,-2]};
// M1 al doble: la bala del chatarrero y del escudo nace en la punta del caño dibujado (donde se ve el aviso rojo), en
// los 3 ángulos. Solo cambia el punto de salida: la velocidad, el hitbox y la cadencia son los de hoy. null = como hoy.
function V3_bocaEnemigo(e){
  if(!enM1()||e.type==='grenadier')return null;const n=nombreE(e),M=V3E[n];if(!M)return null;
  const I=V3_ENEM[n].info,f=e.face>0?0:1,fc=e.face,pose=poseE(e,I),gx=pose.ux,gy=pose.uy,r=alturaE(e),mano=I.mano[r],rec=fc*(e.rec||0);
  const cx=e.x+4+gx,y=e.y+gy,ang=(mano.ang||0)*Math.PI/180*fc;
  if(e.arma){const b=BOCA_ARM[e.arma];if(!b)return null;const px=cx+fc*mano.x,py=y+mano.y;
    const bx=(fc>0?cx+1:cx-1)-rec+fc*b[0],by=y+mano.y-0.5+b[1],dx=bx-px,dy=by-py;
    return{x:px+dx*Math.cos(ang)-dy*Math.sin(ang),y:py+dx*Math.sin(ang)+dy*Math.cos(ang)};}
  const a=M['arma-'+r+'-'+(f===0?'der':'izq')];if(!lista(a))return null;
  if(mano.boca)return{x:e.x+4+gx-rec+fc*mano.boca.x,y:e.y+gy+mano.boca.y}; // el último punto del caño (Personajes)
  const t=puntaDe(a,mano.ang||0,f===1),ux=e.x+(f===0?I.derecha[0]:I.izquierda[0])+gx,uy=e.y+I.derecha[1]+gy;
  return{x:ux-rec+t.x/2,y:uy+t.y/2};}
window.V3_bocaEnemigo=V3_bocaEnemigo;
function V3_enemigo(e,tinte){
  const n=nombreE(e),M=V3E[n];if(!M)return false;
  const I=V3_ENEM[n].info,f=e.face>0?0:1,lado=k=>k===0?'der':'izq',x0=k=>e.x+(k===0?I.derecha[0]:I.izquierda[0]),y0=e.y+I.derecha[1];
  const pz=(k,ld,x,y)=>{const i=M[k+'-'+ld];if(!lista(i))return null;ctx.drawImage(tinte==='blanca'?blancaDe(i):tinte?tenidaDe(i):i,0,0,i.naturalWidth,i.naturalHeight,q(x),q(y),i.naturalWidth/2,i.naturalHeight/2);return i;};
  const pose=poseE(e,I);
  for(const k of['lo-'+pose.leg,'up'])if(!lista(M[k+'-der'])||!lista(M[k+'-izq']))return false;
  const lf=pose.lf??f,gx=pose.ux,gy=pose.uy,ux=x0(f)+gx,uy=y0+gy;
  if(n==='granadero'){
    let tiro='tirar-quieto';
    if(e.state==='aim'){const kk=Math.min(1,clamp(1-e.t/30,0,1)*1.4);tiro=kk<0.5?'tirar-atras':'tirar-arriba';}
    else if(e.post>0)tiro='tirar-adelante';
    pz(tiro==='tirar-arriba'?tiro:'brazo-atras',lado(f),ux,uy);
    pz('lo-'+pose.leg,lado(lf),x0(lf),y0+(pose.hop||0));pz('up',lado(f),ux,uy);
    if(tiro!=='tirar-arriba')pz(tiro,lado(f),ux,uy);
    return true;}
  pz('lo-'+pose.leg,lado(lf),x0(lf),y0+(pose.hop||0));pz('up',lado(f),ux,uy);
  if(n==='endo'&&tinte!=='blanca'){ // el visor ámbar (las barras prendidas): late suave al caminar y se prende fuerte al apuntar;
    // con MOVIMIENTO REDUCIDO no late (alfa fijo)
    const red=typeof MOV_reducido==='function'&&MOV_reducido(),aim=e.state==='aim';
    ctx.save();ctx.globalAlpha=aim?1:red?0.5:0.4+0.25*Math.sin((T+(e.ph||0))/9);try{pz('visor',lado(f),ux,uy);}finally{ctx.restore();}}
  const r=alturaE(e),mano=I.mano[r],fc=e.face,cx=e.x+4+gx,y=e.y+gy,rec=fc*(e.rec||0);
  if(e.arma){ // armados.js: el arma en la mano, girada ang grados sobre ese punto (la mano a media unidad del caño, como hoy)
    const px=cx+fc*mano.x,py=y+mano.y;ctx.save();ctx.translate(q(px),q(py));ctx.rotate(fc*(mano.ang||0)*Math.PI/180);ctx.translate(-q(px),-q(py));
    try{ARM_dibArma(e,cx,y,mano.y-0.5);}finally{ctx.restore();}}
  else{const a=pz('arma-'+r,lado(f),ux-rec,uy);
    if(a&&e.state==='aim'&&e.t<10&&(typeof MOV_reducido==='function'&&MOV_reducido()||(T>>1)%2)){ // el aviso, en la boca; con movimiento reducido, fijo
      const b=V3_bocaEnemigo(e);if(b){ctx.fillStyle=n==='endo'?'#ffb030':'#ff4130';ctx.fillRect(q(b.x-0.75),q(b.y-0.75),1.5,1.5);}}}
  pz('mano-'+r,lado(f),ux-rec,uy);
  if(n==='escudo'&&e.shp>0){ // la puerta de Personajes en lugar de PI_escudo (mismos sx e y), y la mano encima
    // 3 estados (shp 8–6, 5–3, 2–1), cada uno con su -destello para sflash. Con MOVIMIENTO REDUCIDO no hay silueta
    // blanca: la puerta normal con un tinte claro, sostenido 20 cuadros desde el último golpe (con tiro seguido queda
    // prendido en vez de prender y apagar). Sin las piezas nuevas, la silueta blanca o el tinte de antes.
    const red=typeof MOV_reducido==='function'&&MOV_reducido();
    if(e.sflash)e.V3_tinte=T+20;const tinte=red?(e.V3_tinte|0)>T:!!e.sflash;
    const sx=(fc>0?e.x+7:e.x-2.5)+gx,est=e.shp>=6?'puerta':e.shp>=3?'puerta-golpeada':'puerta-rota';
    let pu=M[est+'-'+lado(f)],im=pu;
    if(lista(pu)){if(tinte)im=red?tenidaDe(pu):(lista(M[est+'-destello-'+lado(f)])?M[est+'-destello-'+lado(f)]:blancaDe(pu));}
    else{pu=M[(e.shp<=4?'puerta-rota-':'puerta-')+lado(f)];im=lista(pu)&&tinte?(red?tenidaDe(pu):blancaDe(pu)):pu;}
    if(lista(pu))ctx.drawImage(im,0,0,pu.naturalWidth,pu.naturalHeight,q(sx-0.5),q(y+3.5),pu.naturalWidth/2,pu.naturalHeight/2);
    else if(typeof PI_escudo==='function')PI_escudo(sx,y,'#7d8794','#c08a48',e.shp,!!e.sflash,null);
    pz('mano-puerta',lado(f),ux,uy);}
  return true;}
const ds0=drawSoldier;drawSoldier=function(e){
  if(!enM1())return ds0.apply(this,arguments);
  // golpe (e.flash): hoy, la silueta blanca. Con MOVIMIENTO REDUCIDO, la figura de siempre con un tinte claro sostenido
  // 20 cuadros desde el último golpe (con tiro seguido queda prendido, no prende y apaga), como la puerta
  const red=typeof MOV_reducido==='function'&&MOV_reducido();
  if(e.flash){if(!red)return ds0.apply(this,arguments);e.V3_golpe=T+20;}
  const fl=e.flash;e.flash=0;let ok;try{ok=V3_enemigo(e,red&&(e.V3_golpe|0)>T);}finally{e.flash=fl;}
  if(ok)return;if(e.flash)return ds0.apply(this,arguments);
  const n=(e.type==='soldier'?'chatarrero':'soldado')+(e.face<0?'-izq':''); // sin piezas: la pose fija de la entrega 47
  if(!pon(n,e.x-7.5,e.y-0.5))return ds0.apply(this,arguments);};
// jefes de M1 con MOVIMIENTO REDUCIDO (Pruebas, 14 dic: el golpe ponía al jefe entero en blanco, 20 veces por segundo con
// tiro seguido; ya pasaba en main): sin silueta blanca, un brillo parejo sostenido 20 cuadros desde el último golpe, y
// sin el titileo blanco al morir. Las demás misiones, con el trabajo de movimiento reducido (parp) después de publicar.
if(typeof drawBossAny==='function'){const dba0=drawBossAny;drawBossAny=function(e){
  if(!enM1()||!(typeof MOV_reducido==='function'&&MOV_reducido()))return dba0.apply(this,arguments);
  if(e.flash>0)e.V3_golpe=T+20;const fl=e.flash,t0=T,f0=ctx.filter;e.flash=0;if(e.state==='dying')T=T&~4; // (T>>2)%2 = 0: el titileo al morir, apagado (solo al morir)
  if((e.V3_golpe|0)>t0)ctx.filter='brightness(1.35)';
  try{return dba0.apply(this,arguments);}finally{e.flash=fl;T=t0;ctx.filter=f0;}};}
// el ENDO chico (guinos.js, entrega 49 bloque 4): las mismas piezas que los soldados (lo, up, arma-r*, mano-r*) y el visor.
// El caño sigue el ángulo de la bala, como el chatarrero (la bala del ENDO es la del soldado). Golpe: la silueta blanca de
// las piezas; con MOVIMIENTO REDUCIDO, el tinte claro sostenido 20 cuadros. La manguera y el cañón de rectángulos se van.
if(typeof GU_drawEndo==='function'){const ge0=GU_drawEndo;GU_drawEndo=function(e){
  if(!enM1()||!V3E.endo)return ge0.apply(this,arguments);
  const red=typeof MOV_reducido==='function'&&MOV_reducido();if(e.flash&&red)e.V3_golpe=T+20;
  const fl=e.flash;e.flash=0;let ok;try{ok=V3_enemigo(e,fl&&!red?'blanca':red&&(e.V3_golpe|0)>T);}finally{e.flash=fl;}
  if(!ok)return ge0.apply(this,arguments);};}
const dr0=drawDrone;drawDrone=function(e){
  if(!enM1()||e.wreck||e.flash>0)return dr0.apply(this,arguments);
  if(!pon('dron',e.x-2.5,e.y-3.5))return dr0.apply(this,arguments);
  // el filo #e2e6f4 por fuera de la tinta (Personajes, ajuste de lectura; Dirección, decisión final): de tarde solo arriba
  // (hélices, extremos, el hueco del centro y el lomo); de noche, además, por los costados del cuerpo hasta la barra gris.
  // La panza y la punta de la V, sin filo. Al amanecer y de día nada. Sin parpadeo, y con el golpe no va (ni con el brillo
  // de movimiento reducido)
  const h=typeof CLI!=='undefined'?CLI.hora:'dia',im=V3_FILO_HORAS.dron[h]>0?DRN[h]:null;
  if(im&&!((e.V3_golpe|0)>T)&&im.complete&&im.naturalWidth)ctx.drawImage(im,q(e.x-2.5),q(e.y-3.5),im.naturalWidth/2,im.naturalHeight/2);};
const DRN={};if(typeof V3_NOCHE!=='undefined')for(const k of['tarde','noche']){DRN[k]=new Image();DRN[k].src=V3_NOCHE['dron-'+k];}
const pr0=drawPrisoner;drawPrisoner=function(pr){
  if(!enM1()||pr.state!=='tied'||!onScreen(pr,20))return pr0.apply(this,arguments);
  if(!pon(players.length&&players[0].x<pr.x?'prisionero-izq':'prisionero',pr.x-6.5,pr.y-4.5))return pr0.apply(this,arguments);
  if(pr.glT0!==undefined&&!winT&&!(typeof MC!=='undefined'&&MC&&MC.ganada))globo((typeof TX!=='undefined'&&TX.globos||{}).ayuda||'¡AYUDA!',pr.x+5,pr.y-3,{grito:true,t:T-pr.glT0});};
})();
// ---------- M1 v3 · el ENDO grande (endoG) del momento del robot (Personajes, 48-sets-v3b-m1/endoG; Dirección, 14 dic) ----------
// Piezas lo-* (idle, r0…r5) y up, en -der/-izq; lienzo 58×73 _x2 (28×36 unidades) en (e.x+7−14,5, e.y−0,5).
// · Al subir desde las llamas: las -sombra- opacas (sin globalAlpha ni filter), que suben desde abajo del piso tapadas
//   por el fuego (que va en ON_DRAW, delante); a los 70 cuadros pasa a color y se prende el visor (visor-*, con alfa).
// · Al caminar, up lleva el rebote correr.uy del json. Golpe: las -blanco-; con MOVIMIENTO REDUCIDO, brillo parejo
//   sostenido 20 cuadros (como los soldados y el jefe) y el visor quieto, sin latir.
// · El tiro sale del centro del visor (V3_ojoEndoG, lo usa momentos.js). La caja de golpe no cambia.
(function(){
if(typeof V3_ENDOG==='undefined'||typeof MO_drawRobot!=='function')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const J=V3_ENDOG.endoG,I={};for(const k in J.img){const i=new Image();i.src=J.img[k];I[k]=i;}
const UY=(J.info.correr&&J.info.correr.uy)||[1,0,-1,1,0,-1];
const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth>0;
window.V3_ojoEndoG=function(e){if(!enM1())return null;return{x:e.x+7+(e.face>0?4:-4),y:e.y+11};};
const md0=MO_drawRobot;
MO_drawRobot=function(e){
  if(!enM1())return md0.apply(this,arguments);
  const red=typeof MOV_reducido==='function'&&MOV_reducido(),lado=e.face>0?'der':'izq',fuego=e.st==='fuego';
  const pose=fuego?{leg:'idle',uy:0}:rigPose({...e,onGround:true,vx:e.vx},e.ph);
  const leg=/^r[0-5]$/.test(pose.leg)?pose.leg:'idle',uy=leg==='idle'?(red?0:(pose.uy>0?1:0)):UY[+leg[1]]||0;
  if(e.flash>0&&red)e.V3_golpe=T+20;
  const tipo=fuego&&e.t<70?'-sombra':(e.flash>0&&!red)?'-blanco':'';
  const kl='lo-'+leg+tipo+'-'+lado,ku='up'+tipo+'-'+lado;
  if(!ok(kl)||!ok(ku))return md0.apply(this,arguments);
  // al salir del fuego sube desde abajo: el piso y las llamas lo tapan (en vez de aparecer con transparencia)
  const sube=fuego?Math.round((1-clamp((e.t-15)/50,0,1))*30):0;
  const x=e.x+7-14.5,y=e.y-0.5+sube,f0=ctx.filter;
  ctx.save();if(sube>0){ctx.beginPath();ctx.rect(x-4,e.y-40,40,GROUND-(e.y-40));ctx.clip();}
  if(red&&(e.V3_golpe|0)>T)ctx.filter='brightness(1.35)';
  try{ctx.drawImage(I[kl],x,y,29,36.5);ctx.drawImage(I[ku],x,y+uy,29,36.5);
    const on=!fuego||e.t>=70;
    if(on&&!tipo&&ok('visor-'+lado)){const k=fuego?clamp((e.t-70)/6,0,1):red?0.9:0.75+0.25*Math.sin(T/6);
      ctx.globalAlpha=k;ctx.drawImage(I['visor-'+lado],x,y+uy,29,36.5);}
  }finally{ctx.restore();ctx.filter=f0;}
};
})();
// ---------- M1 v3 · entrega 49 de Personajes, bloques 1 y 2 (V3_CAIDA y V3_ALIADO en m1-v3-aliado-datos.js) ----------
// · Cuerpo que cae: corpse() marca de quién es el cuerpo (chatarrero, granadero, escudo o aliado) y, en M1 con el doble,
//   el cuadro p.cuadro (0–3, los tiempos de hoy) sale de cae-n-der|izq (-der: mira a la derecha y cae a la izquierda,
//   dir<0), apoyado centro abajo: x = p.x+7 − ancho/4, y = p.y+18 − alto/2. Al final se apaga como hoy (titila); con
//   MOVIMIENTO REDUCIDO se desvanece en vez de titilar.
// · Prisionero libre: salto de liberación y corrida con lo-* + up-sinArma (rebote de correr); saludando, lo-idle + saluda-0/1
//   alternando con pr.t>>3. Aliado: lo-* + up-f + arma-aliado en mano.f + mano-f; la hoja verde que flota sigue de hoy.
(function(){
if(typeof V3_ALIADO==='undefined'||typeof V3_CAIDA==='undefined')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const carga=o=>{const m={};for(const k in o){const i=new Image();i.src=o[k];m[k]=i;}return m;};
const AI=carga(V3_ALIADO.img),A=V3_ALIADO.info,CI={};for(const n in V3_CAIDA.img)CI[n]=carga(V3_CAIDA.img[n]);
const ok=i=>i&&i.complete&&i.naturalWidth>0;
// ---- cuerpo que cae ----
if(typeof corpse==='function'){const co0=corpse;corpse=function(set){const n0=parts.length;const r=co0.apply(this,arguments);
  try{const quien=set===SPR.e?'chatarrero':set===SPR.g?'granadero':set===SPR.sh?'escudo':set===SPR.a?'aliado':
      // el cuerpo de LAUTI (cara 6, entrega 52): se reconoce por el set del jugador que muere
      typeof players!=='undefined'&&players.some(q=>q&&(CHARS[q.ci]||CHARS[0]).name==='LAUTI'&&playerSet(q)===set)?'lauti':null;
    if(quien)for(let i=n0;i<parts.length;i++)if(parts[i].k==='spr'){parts[i].v3c=quien;break;}}catch(e){}
  return r;};}
const fdp=FX_dibujarParte;FX_dibujarParte=function(p){
  if(p.k!=='axcae'||!p.v3c||!enM1())return fdp.apply(this,arguments);
  const red=typeof MOV_reducido==='function'&&MOV_reducido();
  if(!red&&p.life<20&&(p.life>>1)%2)return;
  const i=CI[p.v3c]&&CI[p.v3c]['cae-'+p.cuadro+'-'+(p.dir<0?'der':'izq')];if(!ok(i))return fdp.apply(this,arguments);
  const w=i.naturalWidth/2,h=i.naturalHeight/2;
  ctx.save();if(red&&p.life<20)ctx.globalAlpha=Math.max(0,p.life/20);
  try{ctx.drawImage(i,Math.round((p.x+7-w/2)*2)/2,Math.round((p.y+18-h)*2)/2,w,h);}finally{ctx.restore();}};
// ---- piezas del set del aliado ----
const lado=f=>f>0?'der':'izq',o0=(x,f)=>x+(f>0?A.derecha[0]:A.izquierda[0]);
const pon=(k,f,x,y)=>{const i=AI[k+'-'+lado(f)];if(!ok(i))return false;ctx.drawImage(i,Math.round(x*2)/2,Math.round(y*2)/2,i.naturalWidth/2,i.naturalHeight/2);return true;};
const correr=(leg,face)=>{const n=+leg[1],C=A.correr||{};return{uy:C.uy?C.uy[n]:RUN_BOB[n],ux:(C.ux||0)*face};};
// px, py: la x/y de un jugador equivalente (drawRig(set,pose,f,px-3,py)); f: 1 derecha, -1 izquierda
function cuerpo(px,py,f,leg,ux,uy,arriba){
  const X=o0(px,f),Y=py+A.derecha[1];
  if(!pon('lo-'+leg,f,X,Y))return false;
  return pon(arriba,f,X+ux,Y+uy);}
// ---- prisionero libre ----
const prv=drawPrisoner;drawPrisoner=function(pr){
  if(!enM1()||pr.state==='tied'||!onScreen(pr,20))return prv.apply(this,arguments);
  const x=pr.x,y=pr.y,ph=(pr.x*7)|0;let ok2;
  if(pr.state==='freed'){
    if(pr.t<20){const up=-Math.sin(pr.t/20*Math.PI)*8;ok2=cuerpo(x+1,y-4+up,1,'jump',0,0,'up-sinArma');}
    else{const uy=Math.floor((T+ph)/30)%2;ok2=cuerpo(x+1,y-4,1,'idle',0,uy,'saluda-'+((pr.t>>3)&1));}}
  else{const n=Math.floor(pr.t*2.2/RUN_STEP)%6,c=correr('r'+n,-1);ok2=cuerpo(x+1,y-4,-1,'r'+n,c.ux,c.uy,'up-sinArma');}
  if(!ok2)return prv.apply(this,arguments);};
// ---- aliado ----
const dal=drawAlly;drawAlly=function(a){
  if(!enM1())return dal.apply(this,arguments);
  const f=a.face>0?1:-1,pose=rigPose(a,a.ph);let ux=pose.ux,uy=pose.uy;
  if(/^r[0-5]$/.test(pose.leg)){const c=correr(pose.leg,f);uy=c.uy+(pose.hop||0);ux+=c.ux;}
  const X=o0(a.x,f),Y=a.y+A.derecha[1],lf=pose.lf!==undefined?(pose.lf===0?1:-1):f;
  if(!pon('lo-'+pose.leg,lf,o0(a.x,lf),Y+(pose.hop||0))||!pon('up-f',f,X+ux,Y+uy))return dal.apply(this,arguments);
  // el caño largo gris, girado sobre el agarre (mano.f), con el retroceso; y la mano de adelante encima
  const ar=A.armas.aliado,ai=AI['arma-aliado'];
  if(ok(ai)){ctx.save();ctx.translate(Math.round((a.x+4+f*A.mano.f.x+ux)*2)/2,Math.round((a.y+A.mano.f.y+uy)*2)/2);if(f<0)ctx.scale(-1,1);
    ctx.translate(-(a.rec||0),0);ctx.drawImage(ai,-ar.agarre[0]/2,-ar.agarre[1]/2,ai.naturalWidth/2,ai.naturalHeight/2);ctx.restore();}
  pon('mano-f',f,X+ux,Y+uy);
  // la hoja verde que flota (marca del código, como hoy)
  ctx.fillStyle='#4fa84a';ctx.fillRect(q(a.x+2.5+ux),q(a.y-4+uy+Math.sin(T/10)*0.6),3,1.5);ctx.fillRect(q(a.x+3.5+ux),q(a.y-2.5+uy+Math.sin(T/10)*0.6),1,1);};
})();
// ---------- M1 v3 · entrega 49, bloque 3 (V3_OBJ en m1-v3-objetos-datos.js): caja, cofre, premios, munición, candado y chapitas ----------
// Piezas _x2 a la mitad, en el mismo x,y de hoy con origen −0,5 (traen 1 unidad de tinta). Solo en M1 con el doble.
// · El golpe de la caja y del cofre: con MOVIMIENTO REDUCIDO, brillo parejo sostenido 20 cuadros en vez del destello blanco.
// · Premios: la plaquita v3 y la letra encima (txt) como hoy; el titileo de "se va" sigue como hoy (parp, después).
// · Munición: la cajita v3 con su brillo suave de "se agarra"; la llamita del bidón ya viene pintada y fija.
// · Chapitas: chica (cobre) y grande (plata), de frente / de canto / finita según s = |cos(giro)| (>0,6 / >0,25 / el resto).
(function(){
if(typeof V3_OBJ==='undefined')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const I={};for(const k in V3_OBJ){const i=new Image();i.src=V3_OBJ[k];I[k]=i;}
const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth>0;
const red=()=>typeof MOV_reducido==='function'&&MOV_reducido();
const pon=(k,x,y)=>{const i=I[k];ctx.drawImage(i,Math.round(x*2)/2,Math.round(y*2)/2,i.naturalWidth/2,i.naturalHeight/2);};
// el golpe: destello (normal) o brillo sostenido (reducido)
const golpe=(c,base,dest)=>{if(c.flash>0&&red())c.V3_golpe=T+20;
  if(c.flash>0&&!red()&&ok(dest))return[dest,false];return[base,red()&&(c.V3_golpe|0)>T];};
const conBrillo=(b,fn)=>{if(!b)return fn();const f0=ctx.filter;ctx.filter='brightness(1.35)';try{fn();}finally{ctx.filter=f0;}};
// ---- caja ----
// (va por fuera del gancho del escenario, escenario-base.js: ESC_H.caja dibujaba la caja y el cofre Hondo antes de drawVault)
const dc0=drawCrate;drawCrate=function(c){
  if(enM1()&&c.armored&&ok('cofre-0'))return drawVault(c);
  if(!enM1()||!ok('caja'))return dc0.apply(this,arguments);
  const[k,b]=golpe(c,'caja','caja-destello');conBrillo(b,()=>pon(k,c.x-0.5,c.y-0.5));};
// ---- cofre ----
const dv0=drawVault;drawVault=function(c){
  const dmg=1-c.hp/c.max,n=dmg>=0.8?3:dmg>=0.55?2:dmg>=0.3?1:0;
  if(!enM1()||!ok('cofre-'+n))return dv0.apply(this,arguments);
  const[k,b]=golpe(c,'cofre-'+n,'cofre-destello');conBrillo(b,()=>pon(k,c.x-0.5,c.y-0.5));
  if(nearAny(c.x+8,120)&&c.hp===c.max&&(T>>4)%3)txt('¡DISPARALE!',c.x+8,c.y-8,4,'#ffe08a','center');};
// ---- premios ----
const PK={'+':'premio-mas',V:'premio-V',C:'premio-C',H:'premio-H',S:'premio-S',F:'premio-F',R:'premio-R',G:'premio-G'};
const dpk0=drawPickup;drawPickup=function(k){
  if(!enM1()||k.draw||!PK[k.kind]||!ok(PK[k.kind]))return dpk0.apply(this,arguments);
  if(k.life<150&&(T>>2)%2)return;
  const bob=k.vy===0?Math.sin(T/8):0,x=k.x,y=k.y+bob;pon(PK[k.kind],x-0.5,y-0.5);
  if(!'+VC'.includes(k.kind))txt(k.kind,x+5,y+1.5,7,'#fff','center',false);};
if(typeof EA_dibPremio==='function'){const ep0=EA_dibPremio;EA_dibPremio=function(k){
  const key=k.kind==='M'?'premio-M':'premio-puntos';
  if(!enM1()||!ok(key))return ep0.apply(this,arguments);
  const bob=k.vy===0?Math.sin(T/8):0;pon(key,Math.round(k.x)-0.5,Math.round(k.y+bob)-0.5);};}
// ---- munición (y el candado gris de eco-armas.js, encima de la cajita apagada) ----
if(typeof ARM_dibMun==='function'){const am0=ARM_dibMun;ARM_dibMun=function(k){
  if(!enM1()||!ok('mun-'+k.arma))return am0.apply(this,arguments);
  if(k.life<150&&(k.life<60?(T>>1)%2:(T>>2)%2))return;
  const bob=k.vy===0?Math.round(Math.sin((T+k.ph)/9)):0,x=Math.round(k.x),y=Math.round(k.y)+bob+2;
  if(((T+k.ph)%50)<25){ctx.fillStyle='rgba(255,240,180,0.18)';circle(x+5,y+3.5,7);}
  pon('mun-'+k.arma,x-0.5,y-0.5);};}
if(typeof EA_dibMun==='function'){const em0=EA_dibMun;EA_dibMun=function(k){
  if(!enM1()||!ok('candado')||!EA_ON()||EA_alguien(k.arma))return em0.apply(this,arguments);
  if(k.life<150&&(k.life<60?(T>>1)%2:(T>>2)%2))return;
  const sx=k.sacude>0?((k.sacude--)%2?1:-1):0;
  ctx.save();ctx.globalAlpha=0.38;if(sx)ctx.translate(sx,0);ARM_dibMun({...k,life:999,ph:0});ctx.restore();
  const x=Math.round(k.x)+sx,y=Math.round(k.y)+(k.vy===0?Math.round(Math.sin((T+(k.ph||0))/9)):0);
  pon('candado',x+2,y-2);};}
// ---- chapitas ----
if(typeof RC_dibChapa==='function'){const rc0=RC_dibChapa;RC_dibChapa=function(cx,cy,big,giro){
  const s=Math.abs(Math.cos(giro)),k='chapa-'+(big?'grande':'chica')+'-'+(s>0.6?0:s>0.25?1:2);
  if(!enM1()||!ok(k))return rc0.apply(this,arguments);
  const i=I[k],w=i.naturalWidth/2,h=i.naturalHeight/2;pon(k,Math.round(cx)+0.5-w/2,Math.round(cy)+0.5-h/2);};}
})();
// ---------- M1 v3 · entrega 49, bloque 4 (V3_MAQ en m1-v3-maquinas-datos.js): torreta, dron golpeado y derribado, pedazos ----------
// El ENDO chico va arriba, con los soldados (V3_ENEM.endo). Todo _x2 a la mitad, solo en M1 con el doble.
// · Torreta: domo, el caño de 16 direcciones más cercano a e.ang y la base. Los caños 15 y 0 a 9 van DELANTE de la base
//   (con su rótula: así se ven tirando horizontal); los de 10 a 14, detrás. La boca de cada uno cae donde nace la bala de hoy. Tiro (e.burst): la luz blanca titila como
//   hoy; con MOVIMIENTO REDUCIDO, fija. Golpe: -destello; con movimiento reducido, brillo parejo sostenido 20 cuadros.
// · Dron golpeado: dron-destello (con movimiento reducido, el dron de siempre más brillante). Derribado: dron-roto en el giro
//   de 90° más cercano a w.rot (las piezas van contra el reloj: w.rot = 90° es dron-roto-3), sin girar el lienzo; la brasa titila como hoy (T>>2), fija con movimiento reducido.
// · GU_desarmar: chapas, tuercas, tornillos y el visor apagado como piezas, centradas en la partícula, sin girar; la
//   física es la de hoy (partículas 'p' de combate.js), solo cambia el dibujo.
(function(){
if(typeof V3_MAQ==='undefined')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const I={};for(const k in V3_MAQ){const i=new Image();i.src=V3_MAQ[k];I[k]=i;}
const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth>0;
const red=()=>typeof MOV_reducido==='function'&&MOV_reducido();
const pon=(k,x,y)=>{const i=I[k];ctx.drawImage(i,Math.round(x*2)/2,Math.round(y*2)/2,i.naturalWidth/2,i.naturalHeight/2);};
const conBrillo=(b,fn)=>{if(!b)return fn();const f0=ctx.filter;ctx.filter='brightness(1.35)';try{fn();}finally{ctx.filter=f0;}};
// ---- torreta ----
if(typeof drawTurret==='function'){const dt0=drawTurret;drawTurret=function(e){
  if(!enM1()||!ok('torreta')||!ok('torreta-domo'))return dt0.apply(this,arguments);
  if(e.flash>0&&red())e.V3_golpe=T+20;
  const w=e.flash>0&&!red(),b=red()&&(e.V3_golpe|0)>T,x=e.x,y=e.y,cx=x+11,cy=y+5;
  let a=Math.atan2(Math.sin(e.ang||0),Math.cos(e.ang||0));const n=((Math.round(a/(Math.PI/8))%16)+16)%16;
  const base=w&&ok('torreta-destello')?'torreta-destello':e.burst>0&&(red()||(T>>1)%2)&&ok('torreta-tiro')?'torreta-tiro':'torreta';
  const delante=n<=9||n===15,cano=()=>{if(ok('torreta-caño-'+n))pon('torreta-caño-'+n,cx-15.5,cy-15.5);};
  conBrillo(b,()=>{pon(w&&ok('torreta-domo-destello')?'torreta-domo-destello':'torreta-domo',x-1.5,y-4);
    if(!delante)cano();pon(base,x-1.5,y-4);if(delante)cano();});};}
// ---- dron golpeado (el dron quieto lo pone el bloque de la entrega 47, más arriba) ----
if(typeof drawDrone==='function'){const dd0=drawDrone;drawDrone=function(e){
  if(!enM1()||e.wreck)return dd0.apply(this,arguments);
  if(e.flash>0&&red())e.V3_golpe=T+20;
  if(e.flash>0&&!red()&&ok('dron-destello')){pon('dron-destello',e.x-2.5,e.y-3.5);return;}
  if(red()&&(e.V3_golpe|0)>T){const fl=e.flash;e.flash=0;try{return conBrillo(true,()=>dd0.apply(this,arguments));}finally{e.flash=fl;}}
  return dd0.apply(this,arguments);};}
// ---- dron derribado: drawWrecks está en ON_DRAW por referencia, así que se cambia ahí ----
if(typeof drawWrecks==='function'&&typeof ON_DRAW!=='undefined'){const dw0=drawWrecks;
  const dw=function(){
    if(!enM1()||!ok('dron-roto-0-brasa'))return dw0.apply(this,arguments);
    for(const w of wrecks){const g=((Math.round((w.rot||0)/(Math.PI/2))%4)+4)%4,r=(4-g)%4,k='dron-roto-'+r+'-'+(red()||(T>>2)%2?'brasa':'apagado');
      if(!ok(k))continue;const i=I[k];pon(k,q(w.x)-i.naturalWidth/4,q(w.y)-i.naturalHeight/4);}};
  const ix=ON_DRAW.indexOf(dw0);if(ix>=0)ON_DRAW[ix]=dw;drawWrecks=dw;}
// ---- pedazos de GU_desarmar ----
// tamaño de hoy → pieza: 1 → 1, 1,6·k → 2, 2,5·k → 3; con k ≥ 2 (el ENDO grande), un tamaño más (máximo 3)
if(typeof GU_desarmar==='function'){const gd0=GU_desarmar;GU_desarmar=function(x,y,dir,k){
  if(!enM1()||!ok('p/chapa-0-1'))return gd0.apply(this,arguments);
  const n0=parts.length;gd0.apply(this,arguments);
  const g=k>=2?1:0;let ch=0,tt=0;
  for(let i=n0;i<parts.length;i++){const p=parts[i];if(p.k!=='p')continue;let key;
    if(p.col==='#ffb030')key=k>=2?'p/visor-grande':'p/visor-chico';
    else if(p.col==='#c9a43a'){key=(tt%2?'p/tornillo-':'p/tuerca-')+(1+g);tt++;}
    else{const t=p.size>=2.5*k-0.01?3:p.size>1?2:1;key='p/chapa-'+(ch%4)+'-'+Math.min(3,t+g);ch++;}
    if(ok(key)){p.v3pz=key;p.v3col=p.col;p.col='rgba(0,0,0,0)';}}};
  ON_DRAW.push(()=>{if(!enM1())return;for(const p of parts)if(p.v3pz&&!p.gone){const i=I[p.v3pz];if(!ok(p.v3pz))continue;
    pon(p.v3pz,p.x+p.size/2-i.naturalWidth/4,p.y+p.size/2-i.naturalHeight/4);}});}
})();
// ---------- M1 v3 · entrega 49, bloque 5 (V3_CHAT en m1-v3-chatarra-datos.js): CHATARRA ----------
// Solo la CHATARRA común de M1 (sin tipo de vehículo, sin fusión, nivel I, no dorada); las demás, como hoy. Va por fuera de
// todos los envoltorios de drawMech (la captura con borde de arte-jefes-m1.js no hace falta: las piezas traen tinta y luz).
// Piezas _x2 a la mitad, dentro del translate y el espejo de hoy: patas, arma (giro más cercano a m.aim), cuerpo, cañón
// (giro más cercano a m.canAng, con el retroceso a lo largo del caño), cabina; montada, la cabeza del jugador y el vidrio
// como hoy. Los pivotes del arma y del cañón son el centro del cubo medido en los 16 giros (12,75 y 20,75 unidades).
// Golpe: -destello en patas y cuerpo y la silueta blanca en arma y cañón; al morir titila como hoy. Con MOVIMIENTO REDUCIDO,
// brillo parejo sostenido 20 cuadros y sin titileo al morir. La antena (pieza aparte) lleva la luz verde de hoy, más abajo.
(function(){
if(typeof V3_CHAT==='undefined'||typeof drawMech!=='function')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const I={};for(const k in V3_CHAT){const i=new Image();i.src=V3_CHAT[k];I[k]=i;}
const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth>0;
const red=()=>typeof MOV_reducido==='function'&&MOV_reducido();
const blanca=new WeakMap(),blancaDe=i=>{let c=blanca.get(i);if(c)return c;c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
  const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);blanca.set(i,c);return c;};
const pon=(k,x,y,bl)=>{const i=I[k];if(!ok(k))return;const s=bl?blancaDe(i):i;ctx.drawImage(s,0,0,i.naturalWidth,i.naturalHeight,Math.round(x*2)/2,Math.round(y*2)/2,i.naturalWidth/2,i.naturalHeight/2);};
const giro=a=>((Math.round(Math.atan2(Math.sin(a||0),Math.cos(a||0))/(Math.PI/8))%16)+16)%16;
const comun=m=>enM1()&&!m.tipo&&!(m.fus>0)&&(m.lvl||1)<2&&!(typeof VH_t==='function'&&VH_t(m))&&!(typeof V2_t==='function'&&V2_t(m))&&!(typeof AR_dorada==='function'&&AR_dorada());
const dm0=drawMech;drawMech=function(m){
  if(!m||!comun(m)||!ok('chatarra/cuerpo'))return dm0.apply(this,arguments);
  if(!onScreen(m,30))return;
  const ridden=m.ride,parked=!ridden&&!m.dying,R=red();
  if(m.flash>0&&R)m.V3_golpe=T+20;
  const fl=!R&&(m.flash>0||(m.dying>0&&(T>>2)%2)),brillo=R&&(m.V3_golpe|0)>T;
  ctx.save();ctx.translate(q(m.x),q(m.y));if(m.face<0){ctx.translate(m.w,0);ctx.scale(-1,1);}
  const f0=ctx.filter;if(brillo)ctx.filter='brightness(1.35)';
  try{
    const sink=parked||m.dying?4:0,bob=ridden&&m.onGround&&m.vx?Math.abs(Math.sin(m.anim*0.14))*1.2:0,by=sink-bob;
    if(m.jet){const fh=5+(R?2:Math.random()*4); // la llama del jetpack, como hoy (con movimiento reducido, de alto fijo)
      ctx.fillStyle='rgba(255,120,40,0.55)';ctx.fillRect(2.5,18+by,4,fh+2);ctx.fillStyle='#ffd25a';ctx.fillRect(3,18+by,3,fh);
      ctx.fillStyle='#fff6c8';ctx.fillRect(3.8,18+by,1.4,fh*0.55);}
    const pose=!m.onGround?'aire':!ridden?'parado':!m.vx?'quieto':'paso'+(((Math.floor((m.anim||0)*0.14/(2*Math.PI)*6)%6)+6)%6);
    const pk='chatarra/patas-'+pose;pon(fl&&ok(pk+'-destello')?pk+'-destello':pk,-4.5,-2.5);
    pon('chatarra/arma-'+giro(m.aim),18-12.75,12+by-12.75,fl);
    // la antena (antes del cuerpo) y su luz verde: la señal de que se puede montar; titila lento como hoy, con MOVIMIENTO REDUCIDO prendida fija
    if(ok('chatarra/antena')){pon('chatarra/antena',-4.5,-2.5+by,fl);ctx.fillStyle='#17141f';ctx.fillRect(1.9,-3.5+by,2.5,2.5);ctx.fillStyle=R||(T>>4)%2?'#7dff9a':'#2a5a34';ctx.fillRect(2.4,-3+by,1.5,1.5);}
    pon(fl&&ok('chatarra/cuerpo-destello')?'chatarra/cuerpo-destello':'chatarra/cuerpo',-4.5,-2.5+by);
    const ca=m.canAng||0,rc=-(m.recoil||0);
    pon('chatarra/cañon-'+giro(ca),7+rc*Math.cos(ca)-20.75,8.25+by+rc*Math.sin(ca)-20.75,fl);
    pon(ridden?'chatarra/cabina-montado':'chatarra/cabina-vacia',-4.5,-2.5+by);
    if(ridden){const rd=m.by||P;
      // LAUTI (cara 6, entrega 52): su cabeza dibujada (12×16 puntos) en el lugar de los rectángulos; FACU y JOSE, como hoy
      if((CHARS[rd.ci]||CHARS[0]).name==='LAUTI'&&ok('chatarra/jinete-lauti'))pon('chatarra/jinete-lauti',11.5,-0.5+by);
      else{ctx.fillStyle=playerHelmet(rd);ctx.fillRect(12,1+by,4,2);ctx.fillStyle='#efb88d';ctx.fillRect(12.5,3+by,3,2);
      ctx.fillStyle='#1a1a1a';ctx.fillRect(14.5,3.5+by,1,1);ctx.fillStyle=CHARS[rd.ci].pal.r;ctx.fillRect(12,5+by,4,1);}
      ctx.fillStyle='rgba(140,220,225,0.25)';ctx.beginPath();ctx.arc(14,6+by,5,Math.PI,0);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.7)';ctx.fillRect(15.5,2+by,1.5,1);}
  }finally{ctx.filter=f0;ctx.restore();}
  if(parked&&m.cool<=0&&players.some(p=>!p.ride&&!p.dead&&Math.abs(p.x+4-(m.x+11))<44))txt(btn('up')+' SUBIR A LA CHATARRA',m.x+11,m.y-10+Math.sin(T/8)*1.5,6,'#ffe08a','center');};
})();
// ---------- M1 v3 · entrega 49, bloque 5: poste, eslabones y TUERCA apagado (los llama arte-historia.js) ----------
// V3_eslabon: eslabon-frente (i par) o eslabon-canto (i impar), centrado en (x, y); la pasada de tinta aparte no va (true:
// ya está). V3_poste: el poste con capuchón a la mitad en (px − 2,5, GROUND − 27,5). V3_tuerca: el lienzo de TUERCA (o null).
(function(){
if(typeof V3_CHAT==='undefined')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const I={};for(const k of['cadena/eslabon-frente','cadena/eslabon-canto','cadena/poste','tuerca/tuerca-apagado'])if(V3_CHAT[k]){const i=new Image();i.src=V3_CHAT[k];I[k]=i;}
const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth>0;
const pon=(k,x,y)=>{const i=I[k];ctx.drawImage(i,Math.round(x*2)/2,Math.round(y*2)/2,i.naturalWidth/2,i.naturalHeight/2);};
window.V3_eslabon=(x,y,i,ink)=>{const k=i%2?'cadena/eslabon-canto':'cadena/eslabon-frente';if(!enM1()||!ok(k))return false;
  if(!ink){const im=I[k];pon(k,x-im.naturalWidth/4,y-im.naturalHeight/4);}return true;};
window.V3_poste=px=>{if(!enM1()||!ok('cadena/poste'))return false;pon('cadena/poste',px-2.5,GROUND-27.5);return true;};
window.V3_tuerca=()=>enM1()&&ok('tuerca/tuerca-apagado')?I['tuerca/tuerca-apagado']:null;
})();
// ---------- M1 v3 · entrega 49, bloque 6 (V3_AVION en m1-v3-avion-datos.js): el avión ----------
// avion a la mitad en (a.x − 26,5, a.y − 8,5) y la hélice corta/larga alternando con (T>>1)%2 en (a.x + 19,5, a.y − 4,5);
// con MOVIMIENTO REDUCIDO, la larga fija. La sombra en el piso, las bombas (salen de a.y + 6), el trazador y la explosión, como hoy.
(function(){
if(typeof V3_AVION==='undefined'||typeof drawPlane!=='function')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const I={};for(const k in V3_AVION){const i=new Image();i.src=V3_AVION[k];I[k]=i;}
const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth>0;
const pon=(k,x,y)=>{const i=I[k];ctx.drawImage(i,Math.round(x*2)/2,Math.round(y*2)/2,i.naturalWidth/2,i.naturalHeight/2);};
const dp0=drawPlane;drawPlane=function(a){
  if(!enM1()||!ok('avion'))return dp0.apply(this,arguments);
  const x=a.x,y=a.y,red=typeof MOV_reducido==='function'&&MOV_reducido();
  ctx.fillStyle='rgba(20,10,20,0.25)';ctx.beginPath();ctx.ellipse(x+4,GROUND+2,22,2,0,0,7);ctx.fill(); // la sombra, como hoy
  pon('avion',x-26.5,y-8.5);
  const h=red||(T>>1)%2?'helice-1':'helice-0';if(ok(h))pon(h,x+19.5,y-4.5);};
})();
// ---------- M1 v3 · entrega 49, bloque 7 (V3_JEFES en m1-v3-jefes-datos.js): ESCARABAJO DE ÓXIDO y DON BULÓN ----------
// Solo en M1 al doble; en las otras misiones, como hoy. Piezas _x2 a la mitad, dentro del translate y el espejo de hoy.
// ESCARABAJO: cuerpo-<oruga (b.t>>2)%4>, -rafaga con b.burst (el ojito en blanco); la luz de la antena y el fogonazo, en el código.
// La onda del piso: onda-0/1 alternando con (T>>1)%2, espejada si va a la izquierda.
// DON BULÓN: pinza, patas (vuelo / pisotón / paso0..5 / parado), tronco, cabeza (normal / ceño / apagado), cañón, hombro y
// el diente; las llamas de los jets, la lámpara de aviso, el combustible y el halo del diente, en el código.
// El cañón sigue el ángulo REAL de la bala (Dirección): la pieza más cercana (0°, −15°, −30°, −45°) al ángulo de salida del
// obús, escalado por raise; y en M1 la bala sale de la boca dibujada de esa pieza (bulonMuzzle). El tiro no cambia.
// Golpe: la silueta blanca de las piezas; al morir titila como hoy. Con MOVIMIENTO REDUCIDO: brillo parejo sostenido
// 20 cuadros, sin titileo al morir, y los avisos (ojito, lámpara, antena, combustible bajo, la onda) fijos.
(function(){
if(typeof V3_JEFES==='undefined')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const I={};for(const k in V3_JEFES){const i=new Image();i.src=V3_JEFES[k];I[k]=i;}
const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth>0;
const red=()=>typeof MOV_reducido==='function'&&MOV_reducido();
const blanca=new WeakMap(),blancaDe=i=>{let c=blanca.get(i);if(c)return c;c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
  const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);blanca.set(i,c);return c;};
const pon=(k,x,y,bl)=>{const i=I[k];if(!ok(k))return;const s=bl?blancaDe(i):i;ctx.drawImage(s,0,0,i.naturalWidth,i.naturalHeight,Math.round(x*2)/2,Math.round(y*2)/2,i.naturalWidth/2,i.naturalHeight/2);};
// golpe: [silueta blanca, brillo parejo]; con movimiento reducido el brillo se sostiene 20 cuadros y al morir no titila
const golpe=b=>{const R=red();if(b.flash>0&&R)b.V3_golpe=T+20;
  return[!R&&(b.flash>0||(b.state==='dying'&&(T>>2)%2)),R&&(b.V3_golpe|0)>T];};
// ---- ESCARABAJO ----
if(typeof drawBoss==='function'){const db0=drawBoss;drawBoss=function(b){
  if(!enM1()||!ok('escarabajo/cuerpo-0'))return db0.apply(this,arguments);
  const R=red(),[fl,brillo]=golpe(b),f=(b.t>>2)%4,raf=b.burst>0&&(R||(T>>2)%2);
  ctx.save();ctx.translate(Math.round(b.x),Math.round(b.y));if(b.face>0){ctx.translate(b.w,0);ctx.scale(-1,1);}
  const f0=ctx.filter;if(brillo)ctx.filter='brightness(1.35)';
  try{
    pon('escarabajo/cuerpo-'+f+(raf?'-rafaga':''),-20.5,-2.5,fl);
    if(!fl){ctx.fillStyle=R||(T>>4)%2?'#ff3b30':'#5a1a14';ctx.fillRect(18.25,9.75,1.5,1.5); // la luz en la punta de la antena
      if(b.burst>0&&b.bt>6&&(R||(T>>1)%2)){ctx.fillStyle='#ffef9a';ctx.fillRect(-5,31.2,2,2);}} // el fogonazo, en la boca del caño de abajo
  }finally{ctx.filter=f0;ctx.restore();}
  if(!fl&&typeof LUZ_halo==='function'){const ex=b.face>0?b.x+b.w-12:b.x+12;LUZ_halo(ex,b.y+19.5,4,raf?'#ffffff':'#ff3b30',0.3);}};} // el ojito
// las bocas dibujadas (unidades desde b.x, b.y, mirando a la izquierda): el cañón grande entre las mandíbulas (obús) y el
// caño de abajo (ráfaga). jefes.js las pide para que el tiro salga de ahí (solo en M1; el tiro en sí no cambia).
window.V3_escBoca=function(b,cual){if(!enM1()||!ok('escarabajo/cuerpo-0'))return null;
  const[lx,ly]=cual==='obus'?[-11.5,23.75]:[-4,32.2];return{x:b.face<0?b.x+lx:b.x+b.w-lx,y:b.y+ly};};
// ---- la onda del piso ----
if(typeof drawWave==='function'){const dw0=drawWave;drawWave=function(o){
  if(!enM1()||!ok('escarabajo/onda-0'))return dw0.apply(this,arguments);
  const x=q(o.x);ctx.fillStyle='rgba(255,170,80,0.3)';ctx.beginPath();ctx.ellipse(x,GROUND,11,3,0,0,7);ctx.fill(); // el resplandor, como hoy
  ctx.save();ctx.translate(x,0);if(o.dir<0)ctx.scale(-1,1);
  try{pon('escarabajo/onda-'+(red()?0:(T>>1)%2),-11.5,GROUND-14.5);}finally{ctx.restore();}};}
})();
// ---- DON BULÓN (va por fuera del envoltorio de arte-jefes-m1.js: las piezas traen tinta y luz) ----
(function(){
if(typeof V3_JEFES==='undefined'||typeof drawBulon!=='function')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const I={};for(const k in V3_JEFES)if(k.startsWith('bulon/')){const i=new Image();i.src=V3_JEFES[k];I[k]=i;}
const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth>0;
const red=()=>typeof MOV_reducido==='function'&&MOV_reducido();
const blanca=new WeakMap(),blancaDe=i=>{let c=blanca.get(i);if(c)return c;c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
  const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);blanca.set(i,c);return c;};
const pon=(k,x,y,bl)=>{const i=I[k];if(!ok(k))return;const s=bl?blancaDe(i):i;ctx.drawImage(s,0,0,i.naturalWidth,i.naturalHeight,Math.round(x*2)/2,Math.round(y*2)/2,i.naturalWidth/2,i.naturalHeight/2);};
const listo=()=>enM1()&&ok('bulon/tronco');
const NOCHE=new Image();if(typeof V3_NOCHE!=='undefined'&&V3_NOCHE['bulon-cabeza-noche'])NOCHE.src=V3_NOCHE['bulon-cabeza-noche'];
// el cañón: el ángulo real con que sale el obús (vy −3,85 en M1 y vx hacia el jugador, como en jefes.js), escalado por raise;
// la pieza más cercana de 0°, −15°, −30°, −45°. Las bocas, en unidades desde (b.x, b.y) mirando a la derecha (+ sq).
const BOCA=[[56.5,23.5],[58.3,18.4],[58.8,13.0],[57.8,7.6]];
const canIdx=b=>{const r=b.raise||0;if(r<=0)return 0;
  const pcx=P?(P.ride?P.ride.x+11:P.x+4):b.x,mx=b.face>0?b.x+56.5:b.x+b.w-56.5,vx=Math.max(-3.2,Math.min(3.2,(pcx-mx)/74))*b.face;
  const sale=Math.atan2(3.85,vx)*180/Math.PI;return Math.min(3,Math.round(r*sale/15));};
window.V3_bulonCanon=canIdx;
const bm0=bulonMuzzle;bulonMuzzle=function(b){if(!listo())return bm0.apply(this,arguments);
  const[mx,my]=BOCA[canIdx(b)];return{x:b.face>0?b.x+mx:b.x+b.w-mx,y:b.y+my+(b.sq||0),v3:true};};
const db0=drawBulon;drawBulon=function(b){
  if(!listo())return db0.apply(this,arguments);
  const R=red(),dead=b.state==='dying';if(b.flash>0&&R)b.V3_golpe=T+20;
  const fl=!R&&(b.flash>0||(dead&&(T>>2)%2)),brillo=R&&(b.V3_golpe|0)>T;
  const tele=b.mode==='stompT'||b.mode==='shellsT'||b.mode==='flyT'||b.mode==='dropT'||b.mode==='lock';
  const jets=!dead&&(b.mode==='rise'||b.mode==='hover'||b.mode==='lock'||b.mode==='descend'||(b.state==='enter'&&b.t>=60));
  // sombra y marca de caída mientras vuela, como hoy (la marca, fija con movimiento reducido)
  if(!dead&&b.y+b.h<GROUND-6&&b.y>-60){const cx=b.x+b.w/2,s=Math.max(0.35,Math.min(1,1-(GROUND-b.y-b.h)/150));
    if(typeof LUZ_sombra==='function')LUZ_sombra(cx,GROUND,28+20*s,0);
    if(b.mode==='lock'||b.mode==='slam'||(b.state==='enter'&&b.t>=60)){const on=R||(T>>2)%2;ctx.fillStyle=on?'#ff3b30':'#8a1a14';const xl=Math.round(b.x),xr=Math.round(b.x+b.w);
      ctx.fillRect(xl,GROUND-4,7,2);ctx.fillRect(xl,GROUND-4,2,4);ctx.fillRect(xr-7,GROUND-4,7,2);ctx.fillRect(xr-2,GROUND-4,2,4);
      if(on){ctx.fillRect(Math.round(cx)-1,GROUND-8,2,3);ctx.fillRect(Math.round(cx),GROUND-4,1,1);}}}
  const X=Math.round(b.x),Y=Math.round(b.y),sq=Math.round(b.sq||0);
  ctx.save();ctx.translate(X,Y);if(b.face<0){ctx.translate(b.w,0);ctx.scale(-1,1);}
  const f0=ctx.filter;if(brillo)ctx.filter='brightness(1.35)';
  try{
    const pin=Math.round(Math.abs(Math.sin(b.t/12))*2),walkPh=(b.anim||0)*0.24;
    const pose=jets||(!b.onGround&&b.state==='fight')?'vuelo':b.lift>0?(b.lift<6?'pisoton-bajo':'pisoton')
      :b.mode==='walk'?'paso'+(((Math.floor(walkPh/(2*Math.PI)*6))%6)+6)%6:'parado';
    pon('bulon/pinza-'+pin,-16.5,-18.5+sq,fl);
    if(jets){const f=R?6:5+((T>>1)%2)*3; // las llamas de los jets, bajo los pies (con movimiento reducido, de alto fijo)
      for(const fx of[10,28])for(let r=0;r<f;r++){const w=Math.max(1,Math.round(8*(1-r/f)));ctx.fillStyle=r<f*0.4?'#fff3b0':'#ff8a2a';ctx.fillRect(Math.round(fx-w/2),46+r,w,1);}}
    pon('bulon/patas-'+pose,-16.5,-18.5,fl);
    pon('bulon/tronco',-16.5,-18.5+sq,fl);
    if(!fl){ // la lámpara de aviso y el combustible, en sus ventanitas (con movimiento reducido, sin titilar)
      ctx.fillStyle=tele&&(R||(T>>2)%2)?'#ff3b30':'#5a1a14';ctx.fillRect(25,19+sq,3,3);
      ctx.fillStyle='#120c18';ctx.fillRect(31,17+sq,5,8);const fu=Math.max(0,Math.min(1,b.fuel/b.fmax)),hf=Math.round(6*fu);
      ctx.fillStyle=fu<0.34?(R||(T>>3)%2?'#ff5a3c':'#a02a1a'):'#7dff9a';ctx.fillRect(32,18+sq+6-hf,3,hf);}
    pon('bulon/cabeza-'+(dead?'apagado':tele?'ceno':'normal'),-16.5,-18.5+sq,fl);
    // de tarde y de noche, el filo de luz fría arriba de la tuerca (Personajes, ajuste de lectura): misma mezcla que el dron, sin golpe
    {const h=typeof CLI!=='undefined'?CLI.hora:'dia',al=V3_FILO_HORAS.tuerca[h]||0;
      if(al>0&&!fl&&!brillo&&NOCHE.complete&&NOCHE.naturalWidth){const a0=ctx.globalAlpha;ctx.globalAlpha=a0*al;
        ctx.drawImage(NOCHE,-16.5,Math.round((-18.5+sq)*2)/2,NOCHE.naturalWidth/2,NOCHE.naturalHeight/2);ctx.globalAlpha=a0;}}
    pon('bulon/cañon-'+canIdx(b),-16.5,-18.5+sq,fl);
    pon('bulon/hombro',-16.5,-18.5+sq,fl);
    if(!dead)pon('bulon/diente',18.5,18.5+sq,fl); // la muela de oro (sin ella al morir, como hoy)
  }finally{ctx.filter=f0;ctx.restore();}
  if(!dead&&!fl&&b.y>-60&&typeof LUZ_halo==='function'){const lat=R?0.4:0.32+0.12*Math.sin(T/40); // el halo del diente, que late lento
    LUZ_halo(b.face<0?X+b.w-22.5:X+22.5,Y+22.75+sq,8,'#ffd860',lat);}};
})();
// ---------- M1 v3 · retrato del HUD de LAUTI con la cara 6 (entrega 52, vuelta 3) ----------
// hudHead (hud.js) recorta 14×8 del idle viejo; en M1 y solo con LAUTI se dibuja su retrato, misma x, y y tamaño.
(function(){
if(typeof V3_RETRATO==='undefined'||typeof hudHead!=='function')return;
const im=new Image();im.src=V3_RETRATO.lauti;
const hh0=hudHead;hudHead=function(x,y){
  const ci=P?P.ci:charIdx;
  if(DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0&&(CHARS[ci]||CHARS[0]).name==='LAUTI'&&im.complete&&im.naturalWidth)
    {ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight,x,y,14,8);return;}
  return hh0.apply(this,arguments);};
})();
