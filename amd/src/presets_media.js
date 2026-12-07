// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Exercises with media files: the images and sounds are inside the exercise (see engine/media).
 *
 * @module     filter_weblab/presets_media
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

const AVATAR = [
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAUmElEQVR42s3YX4vabKPv8fVKFiIiIi',
    'IiIiIiIsMwDEMppZQSY4wx/nccx3Ec/8QYY8xkHMdam6ZWPPi+ofWG9tF27548sGDtvZ777noK39PA78N1kuv6t38X8An4BQICQY',
    'GQQFggIhAViAnEBRICSYGUQFogI5AVyAnkBS4ELgWuBK4FbgTeCbwX+CDwUeCTwGcBQUAUkARkAUVAFagJNARaAh2BrkBPoC8wEB',
    'gKjAQmApqALmAImAKWgC3gCKwFNgJbgZ3AXsAV8AQOAkeBk8C//XsBXwF/gUCBYIFQgXCBSIFogViBeIFEgWSBVIF0gUyBbIFcgX',
    'yBiwKXBa4KXBe4KfCuwPsCHwp8LPCpwOcCQgGxgFRALqAUUAvUCjQKtAp0CnQL9Ar0CwwKDAuMCkwKaAX0AkYBs4BVwC7gFFgX2B',
    'TYFtgV2BdwC3gFDgWOBU6FM0DEJ+IXCYgERUIiYZGISFQkJhIXSYgkRVIiaZGMSFYkJ5IXuRC5FLkSuRa5EXkn8l7kg8hHkU8in0',
    'UEEVFEEpFFFBFVpCbSEGmJdES6Ij2RvshAZCgyEpmIaCK6iCFiilgitogjshbZiGxFdiJ7EVfEEzmIHEVO4hlQxFfEXyRQJFgkVC',
    'RcJFIkWiRWJF4kUSRZJFUkXSRTJFskVyRf5KLIZZGrItdFboq8K/K+yIciH4t8KvK5iFBELCIVkYsoRdQitSKNIq0inSLdIr0i/S',
    'KDIsMioyKTIloRvYhRxCxiFbGLOEXWRTZFtkV2RfZF3CJekUORY5FT8QyQ8En4JQISQYmQRFgiIhGViEnEJRISSYmURFoiI5GVyE',
    'nkJS4kLiWuJK4lbiTeSbyX+CDxUeKTxGcJQUKUkCRkCUVClahJNCRaEh2JrkRPoi8xkBhKjCQmEpqELmFImBKWhC3hSKwlNhJbiZ',
    '3EXsKV8CQOEkeJk3QGlPCV8JcIlAiWCJUIl4iUiJaIlYiXSJRIlkiVSJfIlMiWyJXIl7gocVniqsR1iZsS70q8L/GhxMcSn0p8Li',
    'GUEEtIJeQSSgm1RK1Eo0SrRKdEt0SvRL/EoMSwxKjEpIRWQi9hlDBLWCXsEk6JdYlNiW2JXYl9CbeEV+JQ4ljiVDoDZHwyfpmATF',
    'AmJBOWichEZWIycZmETFImJZOWychkZXIyeZkLmUuZK5lrmRuZdzLvZT7IfJT5JPNZRpARZSQZWUaRUWVqMg2ZlkxHpivTk+nLDG',
    'SGMiOZiYwmo8sYMqaMJWPLODJrmY3MVmYns5dxZTyZg8xR5iSfAWV8ZfxlAmWCZUJlwmUiZaJlYmXiZRJlkmVSZdJlMmWyZXJl8m',
    'UuylyWuSpzXeamzLsy78t8KPOxzKcyn8sIZcQyUhm5jFJGLVMr0yjTKtMp0y3TK9MvMygzLDMqMymjldHLGGXMMlYZu4xTZl1mU2',
    'ZbZldmX8Yt45U5lDmWOZXPAAWfgl8hoBBUCCmEFSIKUYWYQlwhoZBUSCmkFTIKWYWcQl7hQuFS4UrhWuFG4Z3Ce4UPCh8VPil8Vh',
    'AURAVJQVZQFFSFmkJDoaXQUegq9BT6CgOFocJIYaKgKegKhoKpYCnYCo7CWmGjsFXYKewVXAVP4aBwVDgpZ0AFXwV/hUCFYIVQhX',
    'CFSIVohViFeIVEhWSFVIV0hUyFbIVchXyFiwqXFa4qXFe4qfCuwvsKHyp8rPCpwucKQgWxglRBrqBUUCvUKjQqtCp0KnQr9Cr0Kw',
    'wqDCuMKkwqaBX0CkYFs4JVwa7gVFhX2FTYVthV2FdwK3gVDhWOFU6VM0DFp+JXCagEVUIqYZWISlQlphJXSagkVVIqaZWMSlYlp5',
    'JXuVC5VLlSuVa5UXmn8l7lg8pHlU8qn1UEFVHlf/0HsoqioqrUVBoqLZWOSlelp9JXGagMVUYqExVNRVcxVEwVS8VWcVTWKhuVrc',
    'pOZa/iqngqB5Wjykk9A6r4qvirBKoEq4SqhKtEqkSrxKrEqySqJKukqqSrZKpkq+Sq5KtcVLmsclXluspNlXdV3lf5UP0/i//rWl',
    'U6VbpVelX6VQZVhlVGVSZVtCp6FaOKWcWqYldxqqyrbKpsq+yq7Ku4VbwqhyrHKqfqGVDDV8NfI1AjWCNUI1wjUiNaI1YjXiNRI1',
    'kjVSNdI1MjWyNXI1/josZljasa1zVuaryr/b+n/2PdGr0a/RqDGsMaoxqTGloNvYZRw6xh1bBrODXWNTY1tjV2NfY13BpejUONY4',
    '1T7Qyo46vjrxOoE6wTqhOuE6kTrROrE6+TqJOsk6qTrpOpk62Tq5Ovc1Hnss5Vnes6N/X/3vpf9er06wzqDOuM6kzqaHX0OkYds4',
    '5Vx67j1FnX2dTZ1tnV2ddx63h1DnWOdU71M6CBr4G/QaBBsEGoQbhBpEG0QaxBvEGiQbJBqkG6QaZBtkGuQb7BRYPLBlcNrhv/zP',
    'pf9RsMGgwbjBpMGmgN9AZGA7OB1cBu4DRYN9g02DbYNdg3cBt4DQ4Njg1OjTOgia+Jv0mgSbBJqEm4SaRJtEmsSbxJokmySapJuk',
    'mmSbZJrkm+yUWTyyZXzX9+/a8GTYZNRk0mTbQmehOjidnEamI3cZqsm2yabJvsmuybuE28Jocmxyan5hnQwtfC3yLQItgi1CLcIt',
    'Ii2iLWIt4i0SLZItUi3SLTItsi1yLf4qLFZeuvrv/VsMWoxaSF1kJvYbQwW1gt7BZOi3WLTYtti12LfQu3hdfi0OLY4tQ6A9r42v',
    'jbBNoE24TahNtE2kTbxNrE2yTaJNuk2qTbZNpk2+Ta5NtctP+e9b8atZm00drobYw2Zhurjd3GabNus2mzbbNrs2/jtvHaHNoc25',
    'zaZ0AHXwd/h0CHYIdQh3CHSIdoh1iHeIdEh2SHVId0h0yHbIdch3yHi87fCugw6aB10DsYHcwOVge7g9Nh3WHTYdth12Hfwe3gdT',
    'h0OHY4dc6AW3y3+G8J3BK8JXRL+JbILdFbYrfEb0nckrwldUv6lswt2Vtyt+Rv/871v5rcot2i32LcYt5i3WLf4tyyvmVzy/aW3S',
    '37W9xbvFsOtxxvOd2eAV18XfxdAl2CXUJdwl0iXaJdYl3iXRJdkl1SXdJdMl2yXXJd8t3fAOiiddG7GF3MLlYXu4vTZd1l02XbZd',
    'dl38Xt4nU5dDl2OXXPgDt8d/jvCNwRvCN0R/iOyB3RO2J3xO9I3JG8I3VH+o7MHdk7cnfk734D4A7tDv0O4w7zDusO+w7njvUdmz',
    'u2d+zu2N/h3uHdcbjjeMfp7gzo4evh7xHoEewR6hHuEekR7RHrEe+R6JHskeqR7pHpke2R65Hv/QZAD62H3sPoYfawetg9nB7rHp',
    'se2x67Hvsebg+vx6HHscepdwbc47vHf0/gnuA9oXvC90Tuid4Tuyd+T+Ke5D2pe9L3ZO7J3pO7J3//GwD3aPfo9xj3mPdY99j3OP',
    'es79ncs71nd8/+Hvce757DPcd7TvdnQB9fH3+fQJ9gn1CfcJ9In2ifWJ94n0SfZJ9Un3SfTJ9sn1z/71//K62P3sfoY/ax+th9nD',
    '7rPps+2z67Pvs+bh+vz6HPsc+pfwY84HvA/0DggeADoQfCD0QeiD4QeyD+QOKB5AOpB9IPZB7IPpB7IP/wG07gAe0B/QHjAfMB6w',
    'H7AeeB9QObB7YP7B7YP+A+4D1weOD4wOnhDBjgG+AfEBgQHBAaEB4QGRAdEBsQH5AYkByQGpAekBmQHZAbkB/8BsAAbYA+wBhgDr',
    'AG2AOcAesBmwHbAbsB+wHuAG/AYcBxwGlwBjzie8T/SOCR4COhR8KPRB6JPhJ7JP5I4pHkI6lH0o9kHsk+knsk//gbAI9oj+iPGI',
    '+Yj1iP2I84j6wf2TyyfWT3yP4R9xHvkcMjx0dOj2fAEN8Q/5DAkOCQ0JDwkMiQ6JDYkPiQxJDkkNSQ9JDMkOyQ3JD88DcAhmhD9C',
    'HGEHOINcQe4gxZD9kM2Q7ZDdkPcYd4Qw5DjkNOwzPgCd8T/icCTwSfCD0RfiLyRPSJ2BPxJxJPJJ9IPZF+IvNE9oncE/mn3wB4Qn',
    'tCf8J4wnzCesJ+wnli/cTmie0Tuyf2T7hPeE8cnjg+cXo6A0b4RvhHBEYER4RGhEdERkRHxEbERyRGJEekRqRHZEZkR+RG5EdcjP',
    '7Wf6ERkxHaCH2EMcIcYY2wRzgj1iM2I7YjdiP2I9wR3ojDiOOI0+gMGOMb4x8TGBMcExoTHhMZEx0TGxMfkxiTHJMakx6TGZMdkx',
    'uTH3Mx/lsBYyZjtDH6GGOMOcYaY49xxqzHbMZsx+zG7Me4Y7wxhzHHMafxGTDBN8E/ITAhOCE0ITwhMiE6ITYhPiExITkhNSE9IT',
    'MhOyE3IT/hYsLl5G+6D0wYTZhM0CboE4wJ5gRrgj3BmbCesJmwnbCbsJ/gTvAmHCYcJ5wmZ8AU3xT/lMCU4JTQlPCUyJTolNiU+J',
    'TElOSU1JT0lMyU7JTclPyUiymXU66mf/lGNmU4ZTRlMkWbok8xpphTrCn2FGfKespmynbKbsp+ijvFm3KYcpxymp4BGj4Nv0ZAI6',
    'gR0ghrRDSiGjGNuEZCI6mR0khrZDSyGjmNvMaFxqXGlca19hfuxBoDjaHGSGOioWnoGoaGqWFp2BqOxlpjo7HV2GnsNVwNT+Ogcd',
    'Q4aWfADN8M/4zAjOCM0IzwjMiM6IzYjPiMxIzkjNSM9IzMjOyM3Iz8jIsZlzOuZlzPuJn9U68SM/ozBjOGM0YzJjO0GfoMY4Y5w5',
    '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',
    'ejRvvFmnwErwAAAABJRU5ErkJggg=='
].join('');

const HELLO = [
    'data:audio/wav;base64,UklGRsQPAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAPAACAgICBgYGBgH9+fHt7e3',
    '1/gYSGh4eFg397eHZ1dnh9goeLjY2Lh4F7dXFvcHN5gYiOkpORjIR7c2xpaW11foiRl5mYkoh9cmlkY2dveoaSm5+emI6Bc2dfXF',
    '9odYSSnqWloJWGdWdcVlhgbn+Qn6msp5yMeWdZUVFYZ3mNn6yyr6STf2pYTUpQXnKInq63t62chW5ZSkRIVWqCm6+7vraljXNbSD',
    '9ATGB7lq6+xL+vl3pfSDo4QlZxj6vAysi5oYNkSTgyOEtnh6e/zc7Cq41sTzkwNERefp65ys/Hs5Z1Vz4xMT5WdJWyx8/Lup9/X0',
    'Q0MDlOa4yqws7NwKeIaEs3MDVHYoKivMzPxa+ScVM8MDJBWnmZtcnPybebeltCMzA7UW+QrsTPzL2khGRINjA3SmaHpr/NzsOsjW',
    '1POjAzQ119nbnKz8ezl3ZXPzExPlV0lLHGz8u6oIBgRTQwOU1qi6rBzs7AqIlpTDgwNUZhgqG7zM/FsJJyUzwxMkBZeJm1yM/Jt5',
    'x7XEIzMDtRb4+txM/NvqSFZEk2MDZJZoalvs3Pw6yOblA6MDNDXXyduMrPyLSXd1g/MjE9VHOUscbPy7uggGBGNDA4TWqKqcHOzs',
    'GpimlMODA0RmGBobvLz8axk3NUPTEyQFh3mLTIz8q4nHxcQzMwOlBuj63Dz82+pYZlSTYwNkllhaW+zc/ErY9uUTswM0JcfJy3ys',
    '/ItJh4WUAyMT1UcpOwxs/Mu6GBYUY1MDhMaYmowM7OwamLak04MDRFYICgusvPxrGUc1U9MTI/WHeXtMjPyridfV1DMzA6UG2OrM',
    'PPzb+mhmZKNzA2SGSEpL3Mz8SukG9ROzAzQlt7m7fJz8i1mXhZQDIxPFNxkrDFz8y8ooJiRzUwOExoiajAzs7CqotrTjkwNEVff5',
    '+6y8/GspV0VT4xMT9Xdpazx8/KuZ5+XkQzMDpPbI2rws7Nv6aHZ0o3MDVIY4SjvczPxK6QcFI7MDJBW3qatsnPybaaeVpBMjA8U3',
    'GRr8XPzLyig2NHNTA3S2eIp8DNzsKrjGxOOTA0RF9+n7nLz8eylXVWPjExPlZ1lrLHz8u5nn5eRDQwOU5sjKvCzs2/p4hnSzcwNU',
    'djg6K8zM/Fr5FxUjwwMkFaeZq2yc/Jtpp6W0EyMDtScJGuxM/MvaODY0g1MDdKZ4emv83OwquNbE86MDNEXn6eucrPx7OWdlc/MT',
    'E+VnSVssbPy7qff19FNDA5TmuMqsLOzsCoiWhLODA1R2KCorzMz8WwknFTPDEyQFl5mbXIz8m3m3tbQjMwO1FvkK7Ez8y9pIRkSD',
    'YwN0pmhqa/zc7DrI5tTzowM0NdfZ24ys/HtJd2Vz8xMT1Vc5Sxxs/LuqCAYEU0MDlNaoupwc7OwKiJaUw4MDVGYYGhu8zPxbCTcl',
    'Q9MTJAWXiYtcjPyrecfFxCMzA7UW6PrcTPzb6khWVJNjA2SWWGpb7Nz8Otjm5QOjAzQ118nLjKz8i0mHdYQDIxPVRzk7HGz8u7oY',
    'FhRjQwOE1piqnBzs7BqYpqTTgwNEZggaC7y8/GsZNzVD0xMj9Yd5i0yM/KuJx8XUMzMDpQbo6sw8/NvqWGZUk2MDZJZYWkvs3PxK',
    '2Pb1E7MDNCXHuct8rPyLWYeFlAMjE9VHKTsMXPzLuhgWFGNTA4TGmJqMDOzsGqi2pNOTA0RWCAoLrLz8axlHRVPTExP1d2l7PHz8',
    'q4nX1dQzMwOk9tjqzDzs2/podmSjcwNkhkhKS9zM/ErpBvUTswM0Jbe5u3yc/ItZl5WUAyMDxTcZKvxc/MvKKCYkc1MDdLaIinwM',
    '3OwqqMa045MDRFX3+fusvPx7KVdFY+MTE/V3aWs8fPyrmefl5EMzA5T2yNq8LOzb+mh2dLNzA1SGODo73Mz8SukXBSOzAyQVp6mr',
    'bJz8m2mnlaQTIwPFJwka/Fz8y8o4NjRzUwN0tniKe/zc7Cq4xsTjkwNERefp65y8/Hs5Z1Vj4xMT5WdZWyx8/LuZ9/X0Q0MDlOa4',
    'yrws7NwKeIaEs3MDVHYoOivMzPxa+RcVM8MDJBWnmZtsnPybabeltBMjA7UnCQrsTPzL2jhGNINjA3SmeHpr/NzsOsjW1POjAzRF',
    '59nrnKz8ezlnZXPzIxPlZ0lLHFzsm4nn9hRzczPFBsi6i+ycm8pYhqUD02O0tkgp62xMe+q5BzWEQ6O0heeZWuvsS/r5d8YUs/PU',
    'ZZco2muMG/sp2EaVNEP0VUa4Wesby+tKKLcVtKQkVRZX2Wqre7taaReWJQR0ZPYXeOo7K4tamWgGpXS0hPXXGHnKy0tKubhnFeUU',
    'tPWmyAlaawsqyejHdkVk9QWWh7jp+rr6uhkH1rXFNSWGV2iJmmrKqilINxYlhVWGNxg5OgqKiil4d3aF1YWWFufo2bo6aimYt8bW',
    'JcW2FseoiVn6Ohmo6AcmdgXmFqdoSQmp+fmpCEd2xkYWNpdICMlZudmZGHe3BoZGVqcn2HkZeamJKJf3VtaGdqcXqEjZOWlpGKgX',
    'hxbGpscXiBiY+Tk5CLg3t0b21ucnd/hoyPkI+LhX54c3Bwc3d9g4iMjY2KhYB7dnRzdXh8gYWJioqIhYF9eXd2d3l8gIOGh4eGhI',
    'F+fHp5eXt9f4GDhISEg4F/fn18fH1+f4CBgYGBgYCAf39/f4CAgIGBgYB+fXx8fX+ChIWFg4B8eXd3en6DiIqKh4J7dnNzdn2Ei4',
    '+Pi4R7c25ucnqEjZOUj4Z7cWppbneEj5eZlIl8b2ZkaXSCkZuemY19bmNfY3CAkZ6jnpKAbWBaXmt+kaGnpJaDbl1VWGZ7kaOsqZ',
    'yGb1tRU2F3kKWwr6GKcFpNTVtyjqa0taePc1lJSFVti6a3uq6VdllGQk5oh6a6wLSaeVpEPUhhg6W9xbuhfltBOEFbf6O+ycGog1',
    '1AMzpUeaC/zsiviWBAMDVOc5y9zsuzjmZEMTNKbpe6zcy3lGtHMzJGaJG2zM67mXBLNDFCY4yxys+/nnZQNjA+XoatyM/CpHtUOT',
    'A7WYGoxc/FqIFZOzA5VHujws/IrYdePzA2UHaev8/KsoxjQjE0S3CZu87MtpJpRjIyR2uUt8zNupduSjMxQ2WOs8vOvZx0TjUwQG',
    'CJr8nPwaF5UzgwPVuDqsbPxKZ/VzowOlZ9pcPPx6uEXD0wN1F4oMDPybCKYUEwNU1ym73Oy7SPZ0QxM0ltlrnNzbiVbEgzMkVnkL',
    'XLzryacUw1MUFii7HJz8Cfd1E3MD5dhazHz8OkfVU5MDtYgKfEz8apglo8MDhTeqLBz8iuiF8/MDZPdZ2+z8qyjWRDMTRKb5i6zc',
    'y3k2pGMjJGapO3zM67mG9LNDFDZI2yys++nXVPNjA/X4iuyM/BonpTODA8WoKpxs/Ep4BYOzA5VXykw8/HrIVdPjA3UXefv8/JsY',
    'tiQTE1THGavM7LtZBoRTIzSGyVuM3NuZZtSTMxRGaPtMvOvZtyTTUwQWGKsMnPwKB4UjcwPVyEq8fPw6V+VjowOld/psTPxqqDWz',
    '0wOFJ5ocHPya+JYEAwNU50nL3Oy7OOZUMxM0pul7rNzLeUa0cyMkZpkrbMzruZcEs0MUJjjLLKz7+edlA2MD9eh63Iz8Kje1Q5MD',
    'tZgajFz8WogVk7MDlUe6PCz8ithl4+MDZQdp6/z8qxjGNCMTRLcJm7zsy2kWlGMjJHa5S3zM26l25KMzFDZY6zy869nHNONTBAYI',
    'mvyc/BoXlSODA9W4Oqxs/Epn9XOjA6Vn6lw8/Hq4RcPTA3UnigwM/JsIphQDA1TXObvc7LtI9mRDEzSW2Wuc3NuJVsSDMyRWiRtc',
    'vOvJpxTDQxQWKLscnPv593UTcwPl2FrMfPw6R8VTkwO1iAp8XPxamCWjwwOFN6o8LPyK6HXz8wNk91nb7PyrKNZEMxNEtvmLvOzL',
    'aSakYyMkdqk7fMzbqYb0o0MUNkjbLKz76ddE82MD9fiK7Iz8GielM4MDxagqnGz8SngFg7MDlVfaXDz8eshV0+MDdRd6DAz8mwi2',
    'JBMTVMcZq8zsu1kGdFMjNIbJW4zc25lm1JMzFEZ5C0y869m3JNNTBBYYqwyc/AoHhRNzA9XISrx8/DpX1WOjA6V3+nxM/GqoNbPD',
    'A4U3miwc/Ir4hgQDA1TnScvs7Ls45lQzE0Sm6Xus3Mt5NrRzIyRmmStszOu5lwSzQxQmSMssrPv551UDYwP16HrcjPwqN7VDkwPF',
    'mBqcXPxaiBWTswOVV8pMLPyK2GXj4wNlB2n7/PyrGMY0IxNExwmbvOzLaRaEUyM0drlLjMzbqXbkkzMURmj7PLzr2cc041MEBgia',
    '/Jz8GheVI4MD1bg6rGz8Smflc6MDpWfqbDz8arhFw9MDdSeKHAz8mvimFAMDVNc5u9zsu0j2ZEMTNJbZa5zc24lGxIMzJFaJG1y8',
    '68mnFMNDFBY4uxys+/n3dQNzA+XYasx8/DpHxVOTA7WICoxc/FqYJaPDA4VHujws/IrodfPzA2T3Wevs/Kso1kQjE0S2+Yu87Mtp',
    'JpRjIyR2qTt8zNuphvSjQxQ2WOs8rOvp10TzYwP1+IrsjPwaJ6UzgwPFqCqsbPxKd/WDswOVZ9pcPPx6yFXT4wN1F3oMDPybCLYk',
    'EwNUxymrzOy7WQZ0UyM0hslbjNzbmVbUkzMURnkLTLzrybck01MEFiirDJz8CgeFE3MD1chazHz8OlfVY6MDpYf6fEz8aqg1s8MD',
    'hTeaLBz8iuiGBAMDZOdJ2+zsuzjmVDMTRKbpe6zcy3k2pHMjJGaZK2zM67mXBLNDFCZIyyys+/nnVPNjA/X4etx87BontVOjI+W4',
    'GnwszCpoBbPzQ9V3yhvsrCqYZgRDc9VHecucfCrIpmSTo9UnOWtMPBro9rTj0+UG6Rr8DAsJNxU0E/T2uMqry/sZZ2WEVBTmeHpb',
    'i9spl6XUlDTWSDoLS7spx/Yk1FTWJ+m7C5sp6DZlFITWB7lqy2sqCGa1VKTl53kqizsaGJb1lNT110jqSwr6KMc11RUFxxiqCtrq',
    'OPd2FUUlxvhpyprKORemVXVFxtg5imqqOTfmlbVlxsgJSiqKKUgG1eWV1qfZCfpaKVg3BiW15qe42co6CWhXRlXl9peYqYoJ+Wh3',
    'ZpYWFpd4eVnZ2WiHlsZGNqdoWSmpuVinxvZ2VqdYKPl5mUin5yaWdrdICMlJeTi390bGpsdH+JkZSSi4F3b2xudH6HjpKQioJ5cm',
    '9wdX2FjI+OioN7dHFydnyDiY2MiYN8d3R0d3yCh4qKiIN+eXZ2eHyBhYiIhoN/e3l4enyAg4WGhYJ/fXt7e31/goODg4GAfn19fX',
    '5/gIGBgYCAf39/'
].join('');

export const MEDIA_PRESETS = [
    {
        id: 'ui_my_data',
        category: 'design2',
        files: {
            html: `<main class="card">
    <img class="avatar" src="img/avatar.png" alt="Portrait of Ana" width="128" height="128">
    <h1>My data</h1>
    <dl>
        <dt>Name</dt><dd>Ana Marković</dd>
        <dt>Class</dt><dd>2B</dd>
        <dt>Hobby</dt><dd>Drawing and music</dd>
    </dl>
    <p>Say hello:</p>
    <audio controls src="audio/hello.wav"></audio>
    <!-- Task: replace the data with your own, add a video with the controls attribute and a caption under the picture. -->
</main>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    background: #eef2f7;
    margin: 0;
    padding: 1rem;
}

.card {
    max-width: 28rem;
    margin: 0 auto;
    padding: 1.5rem;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    text-align: center;
}

.avatar {
    border-radius: 50%;
    border: 4px solid #2a5ea8;
}

dl {
    text-align: left;
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 0.25rem 1rem;
}

dt {
    font-weight: bold;
}

dd {
    margin: 0;
}
`,
            js: ``,
        },
        media: {
            'img/avatar.png': {data: AVATAR, source: 'Drawn for WebLab (public domain)'},
            'audio/hello.wav': {data: HELLO, source: 'Generated tones (public domain)'},
        },
    },
];
