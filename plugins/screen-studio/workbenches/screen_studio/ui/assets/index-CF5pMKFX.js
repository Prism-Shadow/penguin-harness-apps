(function () {
  const a = document.createElement("link").relList;
  if (a && a.supports && a.supports("modulepreload")) return;
  for (const v of document.querySelectorAll('link[rel="modulepreload"]')) N(v);
  new MutationObserver((v) => {
    for (const h of v)
      if (h.type === "childList")
        for (const I of h.addedNodes)
          I.tagName === "LINK" && I.rel === "modulepreload" && N(I);
  }).observe(document, { childList: !0, subtree: !0 });
  function d(v) {
    const h = {};
    return (
      v.integrity && (h.integrity = v.integrity),
      v.referrerPolicy && (h.referrerPolicy = v.referrerPolicy),
      v.crossOrigin === "use-credentials"
        ? (h.credentials = "include")
        : v.crossOrigin === "anonymous"
          ? (h.credentials = "omit")
          : (h.credentials = "same-origin"),
      h
    );
  }
  function N(v) {
    if (v.ep) return;
    v.ep = !0;
    const h = d(v);
    fetch(v.href, h);
  }
})();
function kc(u) {
  return u && u.__esModule && Object.prototype.hasOwnProperty.call(u, "default")
    ? u.default
    : u;
}
var zs = { exports: {} },
  $l = {},
  Rs = { exports: {} },
  be = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var rc;
function uf() {
  if (rc) return be;
  rc = 1;
  var u = Symbol.for("react.element"),
    a = Symbol.for("react.portal"),
    d = Symbol.for("react.fragment"),
    N = Symbol.for("react.strict_mode"),
    v = Symbol.for("react.profiler"),
    h = Symbol.for("react.provider"),
    I = Symbol.for("react.context"),
    $ = Symbol.for("react.forward_ref"),
    g = Symbol.for("react.suspense"),
    F = Symbol.for("react.memo"),
    T = Symbol.for("react.lazy"),
    M = Symbol.iterator;
  function R(c) {
    return c === null || typeof c != "object"
      ? null
      : ((c = (M && c[M]) || c["@@iterator"]),
        typeof c == "function" ? c : null);
  }
  var W = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    ce = Object.assign,
    O = {};
  function V(c, y, K) {
    ((this.props = c),
      (this.context = y),
      (this.refs = O),
      (this.updater = K || W));
  }
  ((V.prototype.isReactComponent = {}),
    (V.prototype.setState = function (c, y) {
      if (typeof c != "object" && typeof c != "function" && c != null)
        throw Error(
          "setState(...): takes an object of state variables to update or a function which returns an object of state variables.",
        );
      this.updater.enqueueSetState(this, c, y, "setState");
    }),
    (V.prototype.forceUpdate = function (c) {
      this.updater.enqueueForceUpdate(this, c, "forceUpdate");
    }));
  function ee() {}
  ee.prototype = V.prototype;
  function te(c, y, K) {
    ((this.props = c),
      (this.context = y),
      (this.refs = O),
      (this.updater = K || W));
  }
  var we = (te.prototype = new ee());
  ((we.constructor = te), ce(we, V.prototype), (we.isPureReactComponent = !0));
  var Z = Array.isArray,
    ie = Object.prototype.hasOwnProperty,
    Ue = { current: null },
    Pe = { key: !0, ref: !0, __self: !0, __source: !0 };
  function le(c, y, K) {
    var re,
      fe = {},
      ye = null,
      Te = null;
    if (y != null)
      for (re in (y.ref !== void 0 && (Te = y.ref),
      y.key !== void 0 && (ye = "" + y.key),
      y))
        ie.call(y, re) && !Pe.hasOwnProperty(re) && (fe[re] = y[re]);
    var Fe = arguments.length - 2;
    if (Fe === 1) fe.children = K;
    else if (1 < Fe) {
      for (var Ve = Array(Fe), pe = 0; pe < Fe; pe++)
        Ve[pe] = arguments[pe + 2];
      fe.children = Ve;
    }
    if (c && c.defaultProps)
      for (re in ((Fe = c.defaultProps), Fe))
        fe[re] === void 0 && (fe[re] = Fe[re]);
    return {
      $$typeof: u,
      type: c,
      key: ye,
      ref: Te,
      props: fe,
      _owner: Ue.current,
    };
  }
  function De(c, y) {
    return {
      $$typeof: u,
      type: c.type,
      key: y,
      ref: c.ref,
      props: c.props,
      _owner: c._owner,
    };
  }
  function de(c) {
    return typeof c == "object" && c !== null && c.$$typeof === u;
  }
  function ge(c) {
    var y = { "=": "=0", ":": "=2" };
    return (
      "$" +
      c.replace(/[=:]/g, function (K) {
        return y[K];
      })
    );
  }
  var ze = /\/+/g;
  function ve(c, y) {
    return typeof c == "object" && c !== null && c.key != null
      ? ge("" + c.key)
      : y.toString(36);
  }
  function $e(c, y, K, re, fe) {
    var ye = typeof c;
    (ye === "undefined" || ye === "boolean") && (c = null);
    var Te = !1;
    if (c === null) Te = !0;
    else
      switch (ye) {
        case "string":
        case "number":
          Te = !0;
          break;
        case "object":
          switch (c.$$typeof) {
            case u:
            case a:
              Te = !0;
          }
      }
    if (Te)
      return (
        (Te = c),
        (fe = fe(Te)),
        (c = re === "" ? "." + ve(Te, 0) : re),
        Z(fe)
          ? ((K = ""),
            c != null && (K = c.replace(ze, "$&/") + "/"),
            $e(fe, y, K, "", function (pe) {
              return pe;
            }))
          : fe != null &&
            (de(fe) &&
              (fe = De(
                fe,
                K +
                  (!fe.key || (Te && Te.key === fe.key)
                    ? ""
                    : ("" + fe.key).replace(ze, "$&/") + "/") +
                  c,
              )),
            y.push(fe)),
        1
      );
    if (((Te = 0), (re = re === "" ? "." : re + ":"), Z(c)))
      for (var Fe = 0; Fe < c.length; Fe++) {
        ye = c[Fe];
        var Ve = re + ve(ye, Fe);
        Te += $e(ye, y, K, Ve, fe);
      }
    else if (((Ve = R(c)), typeof Ve == "function"))
      for (c = Ve.call(c), Fe = 0; !(ye = c.next()).done;)
        ((ye = ye.value),
          (Ve = re + ve(ye, Fe++)),
          (Te += $e(ye, y, K, Ve, fe)));
    else if (ye === "object")
      throw (
        (y = String(c)),
        Error(
          "Objects are not valid as a React child (found: " +
            (y === "[object Object]"
              ? "object with keys {" + Object.keys(c).join(", ") + "}"
              : y) +
            "). If you meant to render a collection of children, use an array instead.",
        )
      );
    return Te;
  }
  function rt(c, y, K) {
    if (c == null) return c;
    var re = [],
      fe = 0;
    return (
      $e(c, re, "", "", function (ye) {
        return y.call(K, ye, fe++);
      }),
      re
    );
  }
  function _(c) {
    if (c._status === -1) {
      var y = c._result;
      ((y = y()),
        y.then(
          function (K) {
            (c._status === 0 || c._status === -1) &&
              ((c._status = 1), (c._result = K));
          },
          function (K) {
            (c._status === 0 || c._status === -1) &&
              ((c._status = 2), (c._result = K));
          },
        ),
        c._status === -1 && ((c._status = 0), (c._result = y)));
    }
    if (c._status === 1) return c._result.default;
    throw c._result;
  }
  var ne = { current: null },
    z = { transition: null },
    X = {
      ReactCurrentDispatcher: ne,
      ReactCurrentBatchConfig: z,
      ReactCurrentOwner: Ue,
    };
  function L() {
    throw Error("act(...) is not supported in production builds of React.");
  }
  return (
    (be.Children = {
      map: rt,
      forEach: function (c, y, K) {
        rt(
          c,
          function () {
            y.apply(this, arguments);
          },
          K,
        );
      },
      count: function (c) {
        var y = 0;
        return (
          rt(c, function () {
            y++;
          }),
          y
        );
      },
      toArray: function (c) {
        return (
          rt(c, function (y) {
            return y;
          }) || []
        );
      },
      only: function (c) {
        if (!de(c))
          throw Error(
            "React.Children.only expected to receive a single React element child.",
          );
        return c;
      },
    }),
    (be.Component = V),
    (be.Fragment = d),
    (be.Profiler = v),
    (be.PureComponent = te),
    (be.StrictMode = N),
    (be.Suspense = g),
    (be.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = X),
    (be.act = L),
    (be.cloneElement = function (c, y, K) {
      if (c == null)
        throw Error(
          "React.cloneElement(...): The argument must be a React element, but you passed " +
            c +
            ".",
        );
      var re = ce({}, c.props),
        fe = c.key,
        ye = c.ref,
        Te = c._owner;
      if (y != null) {
        if (
          (y.ref !== void 0 && ((ye = y.ref), (Te = Ue.current)),
          y.key !== void 0 && (fe = "" + y.key),
          c.type && c.type.defaultProps)
        )
          var Fe = c.type.defaultProps;
        for (Ve in y)
          ie.call(y, Ve) &&
            !Pe.hasOwnProperty(Ve) &&
            (re[Ve] = y[Ve] === void 0 && Fe !== void 0 ? Fe[Ve] : y[Ve]);
      }
      var Ve = arguments.length - 2;
      if (Ve === 1) re.children = K;
      else if (1 < Ve) {
        Fe = Array(Ve);
        for (var pe = 0; pe < Ve; pe++) Fe[pe] = arguments[pe + 2];
        re.children = Fe;
      }
      return {
        $$typeof: u,
        type: c.type,
        key: fe,
        ref: ye,
        props: re,
        _owner: Te,
      };
    }),
    (be.createContext = function (c) {
      return (
        (c = {
          $$typeof: I,
          _currentValue: c,
          _currentValue2: c,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
          _defaultValue: null,
          _globalName: null,
        }),
        (c.Provider = { $$typeof: h, _context: c }),
        (c.Consumer = c)
      );
    }),
    (be.createElement = le),
    (be.createFactory = function (c) {
      var y = le.bind(null, c);
      return ((y.type = c), y);
    }),
    (be.createRef = function () {
      return { current: null };
    }),
    (be.forwardRef = function (c) {
      return { $$typeof: $, render: c };
    }),
    (be.isValidElement = de),
    (be.lazy = function (c) {
      return { $$typeof: T, _payload: { _status: -1, _result: c }, _init: _ };
    }),
    (be.memo = function (c, y) {
      return { $$typeof: F, type: c, compare: y === void 0 ? null : y };
    }),
    (be.startTransition = function (c) {
      var y = z.transition;
      z.transition = {};
      try {
        c();
      } finally {
        z.transition = y;
      }
    }),
    (be.unstable_act = L),
    (be.useCallback = function (c, y) {
      return ne.current.useCallback(c, y);
    }),
    (be.useContext = function (c) {
      return ne.current.useContext(c);
    }),
    (be.useDebugValue = function () {}),
    (be.useDeferredValue = function (c) {
      return ne.current.useDeferredValue(c);
    }),
    (be.useEffect = function (c, y) {
      return ne.current.useEffect(c, y);
    }),
    (be.useId = function () {
      return ne.current.useId();
    }),
    (be.useImperativeHandle = function (c, y, K) {
      return ne.current.useImperativeHandle(c, y, K);
    }),
    (be.useInsertionEffect = function (c, y) {
      return ne.current.useInsertionEffect(c, y);
    }),
    (be.useLayoutEffect = function (c, y) {
      return ne.current.useLayoutEffect(c, y);
    }),
    (be.useMemo = function (c, y) {
      return ne.current.useMemo(c, y);
    }),
    (be.useReducer = function (c, y, K) {
      return ne.current.useReducer(c, y, K);
    }),
    (be.useRef = function (c) {
      return ne.current.useRef(c);
    }),
    (be.useState = function (c) {
      return ne.current.useState(c);
    }),
    (be.useSyncExternalStore = function (c, y, K) {
      return ne.current.useSyncExternalStore(c, y, K);
    }),
    (be.useTransition = function () {
      return ne.current.useTransition();
    }),
    (be.version = "18.3.1"),
    be
  );
}
var lc;
function $s() {
  return (lc || ((lc = 1), (Rs.exports = uf())), Rs.exports);
}
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var oc;
function cf() {
  if (oc) return $l;
  oc = 1;
  var u = $s(),
    a = Symbol.for("react.element"),
    d = Symbol.for("react.fragment"),
    N = Object.prototype.hasOwnProperty,
    v = u.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,
    h = { key: !0, ref: !0, __self: !0, __source: !0 };
  function I($, g, F) {
    var T,
      M = {},
      R = null,
      W = null;
    (F !== void 0 && (R = "" + F),
      g.key !== void 0 && (R = "" + g.key),
      g.ref !== void 0 && (W = g.ref));
    for (T in g) N.call(g, T) && !h.hasOwnProperty(T) && (M[T] = g[T]);
    if ($ && $.defaultProps)
      for (T in ((g = $.defaultProps), g)) M[T] === void 0 && (M[T] = g[T]);
    return {
      $$typeof: a,
      type: $,
      key: R,
      ref: W,
      props: M,
      _owner: v.current,
    };
  }
  return (($l.Fragment = d), ($l.jsx = I), ($l.jsxs = I), $l);
}
var ic;
function df() {
  return (ic || ((ic = 1), (zs.exports = cf())), zs.exports);
}
var s = df(),
  Zr = $s();
const C = kc(Zr);
var Ko = {},
  _s = { exports: {} },
  Ut = {},
  Is = { exports: {} },
  Ls = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var sc;
function ff() {
  return (
    sc ||
      ((sc = 1),
      (function (u) {
        function a(z, X) {
          var L = z.length;
          z.push(X);
          e: for (; 0 < L;) {
            var c = (L - 1) >>> 1,
              y = z[c];
            if (0 < v(y, X)) ((z[c] = X), (z[L] = y), (L = c));
            else break e;
          }
        }
        function d(z) {
          return z.length === 0 ? null : z[0];
        }
        function N(z) {
          if (z.length === 0) return null;
          var X = z[0],
            L = z.pop();
          if (L !== X) {
            z[0] = L;
            e: for (var c = 0, y = z.length, K = y >>> 1; c < K;) {
              var re = 2 * (c + 1) - 1,
                fe = z[re],
                ye = re + 1,
                Te = z[ye];
              if (0 > v(fe, L))
                ye < y && 0 > v(Te, fe)
                  ? ((z[c] = Te), (z[ye] = L), (c = ye))
                  : ((z[c] = fe), (z[re] = L), (c = re));
              else if (ye < y && 0 > v(Te, L))
                ((z[c] = Te), (z[ye] = L), (c = ye));
              else break e;
            }
          }
          return X;
        }
        function v(z, X) {
          var L = z.sortIndex - X.sortIndex;
          return L !== 0 ? L : z.id - X.id;
        }
        if (
          typeof performance == "object" &&
          typeof performance.now == "function"
        ) {
          var h = performance;
          u.unstable_now = function () {
            return h.now();
          };
        } else {
          var I = Date,
            $ = I.now();
          u.unstable_now = function () {
            return I.now() - $;
          };
        }
        var g = [],
          F = [],
          T = 1,
          M = null,
          R = 3,
          W = !1,
          ce = !1,
          O = !1,
          V = typeof setTimeout == "function" ? setTimeout : null,
          ee = typeof clearTimeout == "function" ? clearTimeout : null,
          te = typeof setImmediate < "u" ? setImmediate : null;
        typeof navigator < "u" &&
          navigator.scheduling !== void 0 &&
          navigator.scheduling.isInputPending !== void 0 &&
          navigator.scheduling.isInputPending.bind(navigator.scheduling);
        function we(z) {
          for (var X = d(F); X !== null;) {
            if (X.callback === null) N(F);
            else if (X.startTime <= z)
              (N(F), (X.sortIndex = X.expirationTime), a(g, X));
            else break;
            X = d(F);
          }
        }
        function Z(z) {
          if (((O = !1), we(z), !ce))
            if (d(g) !== null) ((ce = !0), _(ie));
            else {
              var X = d(F);
              X !== null && ne(Z, X.startTime - z);
            }
        }
        function ie(z, X) {
          ((ce = !1), O && ((O = !1), ee(le), (le = -1)), (W = !0));
          var L = R;
          try {
            for (
              we(X), M = d(g);
              M !== null && (!(M.expirationTime > X) || (z && !ge()));
            ) {
              var c = M.callback;
              if (typeof c == "function") {
                ((M.callback = null), (R = M.priorityLevel));
                var y = c(M.expirationTime <= X);
                ((X = u.unstable_now()),
                  typeof y == "function"
                    ? (M.callback = y)
                    : M === d(g) && N(g),
                  we(X));
              } else N(g);
              M = d(g);
            }
            if (M !== null) var K = !0;
            else {
              var re = d(F);
              (re !== null && ne(Z, re.startTime - X), (K = !1));
            }
            return K;
          } finally {
            ((M = null), (R = L), (W = !1));
          }
        }
        var Ue = !1,
          Pe = null,
          le = -1,
          De = 5,
          de = -1;
        function ge() {
          return !(u.unstable_now() - de < De);
        }
        function ze() {
          if (Pe !== null) {
            var z = u.unstable_now();
            de = z;
            var X = !0;
            try {
              X = Pe(!0, z);
            } finally {
              X ? ve() : ((Ue = !1), (Pe = null));
            }
          } else Ue = !1;
        }
        var ve;
        if (typeof te == "function")
          ve = function () {
            te(ze);
          };
        else if (typeof MessageChannel < "u") {
          var $e = new MessageChannel(),
            rt = $e.port2;
          (($e.port1.onmessage = ze),
            (ve = function () {
              rt.postMessage(null);
            }));
        } else
          ve = function () {
            V(ze, 0);
          };
        function _(z) {
          ((Pe = z), Ue || ((Ue = !0), ve()));
        }
        function ne(z, X) {
          le = V(function () {
            z(u.unstable_now());
          }, X);
        }
        ((u.unstable_IdlePriority = 5),
          (u.unstable_ImmediatePriority = 1),
          (u.unstable_LowPriority = 4),
          (u.unstable_NormalPriority = 3),
          (u.unstable_Profiling = null),
          (u.unstable_UserBlockingPriority = 2),
          (u.unstable_cancelCallback = function (z) {
            z.callback = null;
          }),
          (u.unstable_continueExecution = function () {
            ce || W || ((ce = !0), _(ie));
          }),
          (u.unstable_forceFrameRate = function (z) {
            0 > z || 125 < z
              ? console.error(
                  "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported",
                )
              : (De = 0 < z ? Math.floor(1e3 / z) : 5);
          }),
          (u.unstable_getCurrentPriorityLevel = function () {
            return R;
          }),
          (u.unstable_getFirstCallbackNode = function () {
            return d(g);
          }),
          (u.unstable_next = function (z) {
            switch (R) {
              case 1:
              case 2:
              case 3:
                var X = 3;
                break;
              default:
                X = R;
            }
            var L = R;
            R = X;
            try {
              return z();
            } finally {
              R = L;
            }
          }),
          (u.unstable_pauseExecution = function () {}),
          (u.unstable_requestPaint = function () {}),
          (u.unstable_runWithPriority = function (z, X) {
            switch (z) {
              case 1:
              case 2:
              case 3:
              case 4:
              case 5:
                break;
              default:
                z = 3;
            }
            var L = R;
            R = z;
            try {
              return X();
            } finally {
              R = L;
            }
          }),
          (u.unstable_scheduleCallback = function (z, X, L) {
            var c = u.unstable_now();
            switch (
              (typeof L == "object" && L !== null
                ? ((L = L.delay),
                  (L = typeof L == "number" && 0 < L ? c + L : c))
                : (L = c),
              z)
            ) {
              case 1:
                var y = -1;
                break;
              case 2:
                y = 250;
                break;
              case 5:
                y = 1073741823;
                break;
              case 4:
                y = 1e4;
                break;
              default:
                y = 5e3;
            }
            return (
              (y = L + y),
              (z = {
                id: T++,
                callback: X,
                priorityLevel: z,
                startTime: L,
                expirationTime: y,
                sortIndex: -1,
              }),
              L > c
                ? ((z.sortIndex = L),
                  a(F, z),
                  d(g) === null &&
                    z === d(F) &&
                    (O ? (ee(le), (le = -1)) : (O = !0), ne(Z, L - c)))
                : ((z.sortIndex = y), a(g, z), ce || W || ((ce = !0), _(ie))),
              z
            );
          }),
          (u.unstable_shouldYield = ge),
          (u.unstable_wrapCallback = function (z) {
            var X = R;
            return function () {
              var L = R;
              R = X;
              try {
                return z.apply(this, arguments);
              } finally {
                R = L;
              }
            };
          }));
      })(Ls)),
    Ls
  );
}
var ac;
function pf() {
  return (ac || ((ac = 1), (Is.exports = ff())), Is.exports);
}
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var uc;
function mf() {
  if (uc) return Ut;
  uc = 1;
  var u = $s(),
    a = pf();
  function d(e) {
    for (
      var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e,
        n = 1;
      n < arguments.length;
      n++
    )
      t += "&args[]=" + encodeURIComponent(arguments[n]);
    return (
      "Minified React error #" +
      e +
      "; visit " +
      t +
      " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    );
  }
  var N = new Set(),
    v = {};
  function h(e, t) {
    (I(e, t), I(e + "Capture", t));
  }
  function I(e, t) {
    for (v[e] = t, e = 0; e < t.length; e++) N.add(t[e]);
  }
  var $ = !(
      typeof window > "u" ||
      typeof window.document > "u" ||
      typeof window.document.createElement > "u"
    ),
    g = Object.prototype.hasOwnProperty,
    F =
      /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,
    T = {},
    M = {};
  function R(e) {
    return g.call(M, e)
      ? !0
      : g.call(T, e)
        ? !1
        : F.test(e)
          ? (M[e] = !0)
          : ((T[e] = !0), !1);
  }
  function W(e, t, n, r) {
    if (n !== null && n.type === 0) return !1;
    switch (typeof t) {
      case "function":
      case "symbol":
        return !0;
      case "boolean":
        return r
          ? !1
          : n !== null
            ? !n.acceptsBooleans
            : ((e = e.toLowerCase().slice(0, 5)),
              e !== "data-" && e !== "aria-");
      default:
        return !1;
    }
  }
  function ce(e, t, n, r) {
    if (t === null || typeof t > "u" || W(e, t, n, r)) return !0;
    if (r) return !1;
    if (n !== null)
      switch (n.type) {
        case 3:
          return !t;
        case 4:
          return t === !1;
        case 5:
          return isNaN(t);
        case 6:
          return isNaN(t) || 1 > t;
      }
    return !1;
  }
  function O(e, t, n, r, l, o, i) {
    ((this.acceptsBooleans = t === 2 || t === 3 || t === 4),
      (this.attributeName = r),
      (this.attributeNamespace = l),
      (this.mustUseProperty = n),
      (this.propertyName = e),
      (this.type = t),
      (this.sanitizeURL = o),
      (this.removeEmptyString = i));
  }
  var V = {};
  ("children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style"
    .split(" ")
    .forEach(function (e) {
      V[e] = new O(e, 0, !1, e, null, !1, !1);
    }),
    [
      ["acceptCharset", "accept-charset"],
      ["className", "class"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
    ].forEach(function (e) {
      var t = e[0];
      V[t] = new O(t, 1, !1, e[1], null, !1, !1);
    }),
    ["contentEditable", "draggable", "spellCheck", "value"].forEach(
      function (e) {
        V[e] = new O(e, 2, !1, e.toLowerCase(), null, !1, !1);
      },
    ),
    [
      "autoReverse",
      "externalResourcesRequired",
      "focusable",
      "preserveAlpha",
    ].forEach(function (e) {
      V[e] = new O(e, 2, !1, e, null, !1, !1);
    }),
    "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope"
      .split(" ")
      .forEach(function (e) {
        V[e] = new O(e, 3, !1, e.toLowerCase(), null, !1, !1);
      }),
    ["checked", "multiple", "muted", "selected"].forEach(function (e) {
      V[e] = new O(e, 3, !0, e, null, !1, !1);
    }),
    ["capture", "download"].forEach(function (e) {
      V[e] = new O(e, 4, !1, e, null, !1, !1);
    }),
    ["cols", "rows", "size", "span"].forEach(function (e) {
      V[e] = new O(e, 6, !1, e, null, !1, !1);
    }),
    ["rowSpan", "start"].forEach(function (e) {
      V[e] = new O(e, 5, !1, e.toLowerCase(), null, !1, !1);
    }));
  var ee = /[\-:]([a-z])/g;
  function te(e) {
    return e[1].toUpperCase();
  }
  ("accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height"
    .split(" ")
    .forEach(function (e) {
      var t = e.replace(ee, te);
      V[t] = new O(t, 1, !1, e, null, !1, !1);
    }),
    "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type"
      .split(" ")
      .forEach(function (e) {
        var t = e.replace(ee, te);
        V[t] = new O(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
      }),
    ["xml:base", "xml:lang", "xml:space"].forEach(function (e) {
      var t = e.replace(ee, te);
      V[t] = new O(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
    }),
    ["tabIndex", "crossOrigin"].forEach(function (e) {
      V[e] = new O(e, 1, !1, e.toLowerCase(), null, !1, !1);
    }),
    (V.xlinkHref = new O(
      "xlinkHref",
      1,
      !1,
      "xlink:href",
      "http://www.w3.org/1999/xlink",
      !0,
      !1,
    )),
    ["src", "href", "action", "formAction"].forEach(function (e) {
      V[e] = new O(e, 1, !1, e.toLowerCase(), null, !0, !0);
    }));
  function we(e, t, n, r) {
    var l = V.hasOwnProperty(t) ? V[t] : null;
    (l !== null
      ? l.type !== 0
      : r ||
        !(2 < t.length) ||
        (t[0] !== "o" && t[0] !== "O") ||
        (t[1] !== "n" && t[1] !== "N")) &&
      (ce(t, n, l, r) && (n = null),
      r || l === null
        ? R(t) &&
          (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n))
        : l.mustUseProperty
          ? (e[l.propertyName] = n === null ? (l.type === 3 ? !1 : "") : n)
          : ((t = l.attributeName),
            (r = l.attributeNamespace),
            n === null
              ? e.removeAttribute(t)
              : ((l = l.type),
                (n = l === 3 || (l === 4 && n === !0) ? "" : "" + n),
                r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
  }
  var Z = u.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,
    ie = Symbol.for("react.element"),
    Ue = Symbol.for("react.portal"),
    Pe = Symbol.for("react.fragment"),
    le = Symbol.for("react.strict_mode"),
    De = Symbol.for("react.profiler"),
    de = Symbol.for("react.provider"),
    ge = Symbol.for("react.context"),
    ze = Symbol.for("react.forward_ref"),
    ve = Symbol.for("react.suspense"),
    $e = Symbol.for("react.suspense_list"),
    rt = Symbol.for("react.memo"),
    _ = Symbol.for("react.lazy"),
    ne = Symbol.for("react.offscreen"),
    z = Symbol.iterator;
  function X(e) {
    return e === null || typeof e != "object"
      ? null
      : ((e = (z && e[z]) || e["@@iterator"]),
        typeof e == "function" ? e : null);
  }
  var L = Object.assign,
    c;
  function y(e) {
    if (c === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        c = (t && t[1]) || "";
      }
    return (
      `
` +
      c +
      e
    );
  }
  var K = !1;
  function re(e, t) {
    if (!e || K) return "";
    K = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      if (t)
        if (
          ((t = function () {
            throw Error();
          }),
          Object.defineProperty(t.prototype, "props", {
            set: function () {
              throw Error();
            },
          }),
          typeof Reflect == "object" && Reflect.construct)
        ) {
          try {
            Reflect.construct(t, []);
          } catch (S) {
            var r = S;
          }
          Reflect.construct(e, [], t);
        } else {
          try {
            t.call();
          } catch (S) {
            r = S;
          }
          e.call(t.prototype);
        }
      else {
        try {
          throw Error();
        } catch (S) {
          r = S;
        }
        e();
      }
    } catch (S) {
      if (S && r && typeof S.stack == "string") {
        for (
          var l = S.stack.split(`
`),
            o = r.stack.split(`
`),
            i = l.length - 1,
            f = o.length - 1;
          1 <= i && 0 <= f && l[i] !== o[f];
        )
          f--;
        for (; 1 <= i && 0 <= f; i--, f--)
          if (l[i] !== o[f]) {
            if (i !== 1 || f !== 1)
              do
                if ((i--, f--, 0 > f || l[i] !== o[f])) {
                  var p =
                    `
` + l[i].replace(" at new ", " at ");
                  return (
                    e.displayName &&
                      p.includes("<anonymous>") &&
                      (p = p.replace("<anonymous>", e.displayName)),
                    p
                  );
                }
              while (1 <= i && 0 <= f);
            break;
          }
      }
    } finally {
      ((K = !1), (Error.prepareStackTrace = n));
    }
    return (e = e ? e.displayName || e.name : "") ? y(e) : "";
  }
  function fe(e) {
    switch (e.tag) {
      case 5:
        return y(e.type);
      case 16:
        return y("Lazy");
      case 13:
        return y("Suspense");
      case 19:
        return y("SuspenseList");
      case 0:
      case 2:
      case 15:
        return ((e = re(e.type, !1)), e);
      case 11:
        return ((e = re(e.type.render, !1)), e);
      case 1:
        return ((e = re(e.type, !0)), e);
      default:
        return "";
    }
  }
  function ye(e) {
    if (e == null) return null;
    if (typeof e == "function") return e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case Pe:
        return "Fragment";
      case Ue:
        return "Portal";
      case De:
        return "Profiler";
      case le:
        return "StrictMode";
      case ve:
        return "Suspense";
      case $e:
        return "SuspenseList";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case ge:
          return (e.displayName || "Context") + ".Consumer";
        case de:
          return (e._context.displayName || "Context") + ".Provider";
        case ze:
          var t = e.render;
          return (
            (e = e.displayName),
            e ||
              ((e = t.displayName || t.name || ""),
              (e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef")),
            e
          );
        case rt:
          return (
            (t = e.displayName || null),
            t !== null ? t : ye(e.type) || "Memo"
          );
        case _:
          ((t = e._payload), (e = e._init));
          try {
            return ye(e(t));
          } catch {}
      }
    return null;
  }
  function Te(e) {
    var t = e.type;
    switch (e.tag) {
      case 24:
        return "Cache";
      case 9:
        return (t.displayName || "Context") + ".Consumer";
      case 10:
        return (t._context.displayName || "Context") + ".Provider";
      case 18:
        return "DehydratedFragment";
      case 11:
        return (
          (e = t.render),
          (e = e.displayName || e.name || ""),
          t.displayName || (e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef")
        );
      case 7:
        return "Fragment";
      case 5:
        return t;
      case 4:
        return "Portal";
      case 3:
        return "Root";
      case 6:
        return "Text";
      case 16:
        return ye(t);
      case 8:
        return t === le ? "StrictMode" : "Mode";
      case 22:
        return "Offscreen";
      case 12:
        return "Profiler";
      case 21:
        return "Scope";
      case 13:
        return "Suspense";
      case 19:
        return "SuspenseList";
      case 25:
        return "TracingMarker";
      case 1:
      case 0:
      case 17:
      case 2:
      case 14:
      case 15:
        if (typeof t == "function") return t.displayName || t.name || null;
        if (typeof t == "string") return t;
    }
    return null;
  }
  function Fe(e) {
    switch (typeof e) {
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function Ve(e) {
    var t = e.type;
    return (
      (e = e.nodeName) &&
      e.toLowerCase() === "input" &&
      (t === "checkbox" || t === "radio")
    );
  }
  function pe(e) {
    var t = Ve(e) ? "checked" : "value",
      n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t),
      r = "" + e[t];
    if (
      !e.hasOwnProperty(t) &&
      typeof n < "u" &&
      typeof n.get == "function" &&
      typeof n.set == "function"
    ) {
      var l = n.get,
        o = n.set;
      return (
        Object.defineProperty(e, t, {
          configurable: !0,
          get: function () {
            return l.call(this);
          },
          set: function (i) {
            ((r = "" + i), o.call(this, i));
          },
        }),
        Object.defineProperty(e, t, { enumerable: n.enumerable }),
        {
          getValue: function () {
            return r;
          },
          setValue: function (i) {
            r = "" + i;
          },
          stopTracking: function () {
            ((e._valueTracker = null), delete e[t]);
          },
        }
      );
    }
  }
  function lt(e) {
    e._valueTracker || (e._valueTracker = pe(e));
  }
  function qe(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(),
      r = "";
    return (
      e && (r = Ve(e) ? (e.checked ? "true" : "false") : e.value),
      (e = r),
      e !== n ? (t.setValue(e), !0) : !1
    );
  }
  function We(e) {
    if (
      ((e = e || (typeof document < "u" ? document : void 0)), typeof e > "u")
    )
      return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Ye(e, t) {
    var n = t.checked;
    return L({}, t, {
      defaultChecked: void 0,
      defaultValue: void 0,
      value: void 0,
      checked: n ?? e._wrapperState.initialChecked,
    });
  }
  function wt(e, t) {
    var n = t.defaultValue == null ? "" : t.defaultValue,
      r = t.checked != null ? t.checked : t.defaultChecked;
    ((n = Fe(t.value != null ? t.value : n)),
      (e._wrapperState = {
        initialChecked: r,
        initialValue: n,
        controlled:
          t.type === "checkbox" || t.type === "radio"
            ? t.checked != null
            : t.value != null,
      }));
  }
  function jt(e, t) {
    ((t = t.checked), t != null && we(e, "checked", t, !1));
  }
  function Re(e, t) {
    jt(e, t);
    var n = Fe(t.value),
      r = t.type;
    if (n != null)
      r === "number"
        ? ((n === 0 && e.value === "") || e.value != n) && (e.value = "" + n)
        : e.value !== "" + n && (e.value = "" + n);
    else if (r === "submit" || r === "reset") {
      e.removeAttribute("value");
      return;
    }
    (t.hasOwnProperty("value")
      ? B(e, t.type, n)
      : t.hasOwnProperty("defaultValue") && B(e, t.type, Fe(t.defaultValue)),
      t.checked == null &&
        t.defaultChecked != null &&
        (e.defaultChecked = !!t.defaultChecked));
  }
  function qt(e, t, n) {
    if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
      var r = t.type;
      if (!(
        (r !== "submit" && r !== "reset") ||
        (t.value !== void 0 && t.value !== null)
      ))
        return;
      ((t = "" + e._wrapperState.initialValue),
        n || t === e.value || (e.value = t),
        (e.defaultValue = t));
    }
    ((n = e.name),
      n !== "" && (e.name = ""),
      (e.defaultChecked = !!e._wrapperState.initialChecked),
      n !== "" && (e.name = n));
  }
  function B(e, t, n) {
    (t !== "number" || We(e.ownerDocument) !== e) &&
      (n == null
        ? (e.defaultValue = "" + e._wrapperState.initialValue)
        : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
  }
  var ht = Array.isArray;
  function Et(e, t, n, r) {
    if (((e = e.options), t)) {
      t = {};
      for (var l = 0; l < n.length; l++) t["$" + n[l]] = !0;
      for (n = 0; n < e.length; n++)
        ((l = t.hasOwnProperty("$" + e[n].value)),
          e[n].selected !== l && (e[n].selected = l),
          l && r && (e[n].defaultSelected = !0));
    } else {
      for (n = "" + Fe(n), t = null, l = 0; l < e.length; l++) {
        if (e[l].value === n) {
          ((e[l].selected = !0), r && (e[l].defaultSelected = !0));
          return;
        }
        t !== null || e[l].disabled || (t = e[l]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function fn(e, t) {
    if (t.dangerouslySetInnerHTML != null) throw Error(d(91));
    return L({}, t, {
      value: void 0,
      defaultValue: void 0,
      children: "" + e._wrapperState.initialValue,
    });
  }
  function kn(e, t) {
    var n = t.value;
    if (n == null) {
      if (((n = t.children), (t = t.defaultValue), n != null)) {
        if (t != null) throw Error(d(92));
        if (ht(n)) {
          if (1 < n.length) throw Error(d(93));
          n = n[0];
        }
        t = n;
      }
      (t == null && (t = ""), (n = t));
    }
    e._wrapperState = { initialValue: Fe(n) };
  }
  function Sn(e, t) {
    var n = Fe(t.value),
      r = Fe(t.defaultValue);
    (n != null &&
      ((n = "" + n),
      n !== e.value && (e.value = n),
      t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)),
      r != null && (e.defaultValue = "" + r));
  }
  function Nn(e) {
    var t = e.textContent;
    t === e._wrapperState.initialValue &&
      t !== "" &&
      t !== null &&
      (e.value = t);
  }
  function or(e) {
    switch (e) {
      case "svg":
        return "http://www.w3.org/2000/svg";
      case "math":
        return "http://www.w3.org/1998/Math/MathML";
      default:
        return "http://www.w3.org/1999/xhtml";
    }
  }
  function On(e, t) {
    return e == null || e === "http://www.w3.org/1999/xhtml"
      ? or(t)
      : e === "http://www.w3.org/2000/svg" && t === "foreignObject"
        ? "http://www.w3.org/1999/xhtml"
        : e;
  }
  var Jt,
    ir = (function (e) {
      return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction
        ? function (t, n, r, l) {
            MSApp.execUnsafeLocalFunction(function () {
              return e(t, n, r, l);
            });
          }
        : e;
    })(function (e, t) {
      if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e)
        e.innerHTML = t;
      else {
        for (
          Jt = Jt || document.createElement("div"),
            Jt.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>",
            t = Jt.firstChild;
          e.firstChild;
        )
          e.removeChild(e.firstChild);
        for (; t.firstChild;) e.appendChild(t.firstChild);
      }
    });
  function Pn(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var Cn = {
      animationIterationCount: !0,
      aspectRatio: !0,
      borderImageOutset: !0,
      borderImageSlice: !0,
      borderImageWidth: !0,
      boxFlex: !0,
      boxFlexGroup: !0,
      boxOrdinalGroup: !0,
      columnCount: !0,
      columns: !0,
      flex: !0,
      flexGrow: !0,
      flexPositive: !0,
      flexShrink: !0,
      flexNegative: !0,
      flexOrder: !0,
      gridArea: !0,
      gridRow: !0,
      gridRowEnd: !0,
      gridRowSpan: !0,
      gridRowStart: !0,
      gridColumn: !0,
      gridColumnEnd: !0,
      gridColumnSpan: !0,
      gridColumnStart: !0,
      fontWeight: !0,
      lineClamp: !0,
      lineHeight: !0,
      opacity: !0,
      order: !0,
      orphans: !0,
      tabSize: !0,
      widows: !0,
      zIndex: !0,
      zoom: !0,
      fillOpacity: !0,
      floodOpacity: !0,
      stopOpacity: !0,
      strokeDasharray: !0,
      strokeDashoffset: !0,
      strokeMiterlimit: !0,
      strokeOpacity: !0,
      strokeWidth: !0,
    },
    $n = ["Webkit", "ms", "Moz", "O"];
  Object.keys(Cn).forEach(function (e) {
    $n.forEach(function (t) {
      ((t = t + e.charAt(0).toUpperCase() + e.substring(1)), (Cn[t] = Cn[e]));
    });
  });
  function en(e, t, n) {
    return t == null || typeof t == "boolean" || t === ""
      ? ""
      : n || typeof t != "number" || t === 0 || (Cn.hasOwnProperty(e) && Cn[e])
        ? ("" + t).trim()
        : t + "px";
  }
  function qr(e, t) {
    e = e.style;
    for (var n in t)
      if (t.hasOwnProperty(n)) {
        var r = n.indexOf("--") === 0,
          l = en(n, t[n], r);
        (n === "float" && (n = "cssFloat"),
          r ? e.setProperty(n, l) : (e[n] = l));
      }
  }
  var _t = L(
    { menuitem: !0 },
    {
      area: !0,
      base: !0,
      br: !0,
      col: !0,
      embed: !0,
      hr: !0,
      img: !0,
      input: !0,
      keygen: !0,
      link: !0,
      meta: !0,
      param: !0,
      source: !0,
      track: !0,
      wbr: !0,
    },
  );
  function bt(e, t) {
    if (t) {
      if (_t[e] && (t.children != null || t.dangerouslySetInnerHTML != null))
        throw Error(d(137, e));
      if (t.dangerouslySetInnerHTML != null) {
        if (t.children != null) throw Error(d(60));
        if (
          typeof t.dangerouslySetInnerHTML != "object" ||
          !("__html" in t.dangerouslySetInnerHTML)
        )
          throw Error(d(61));
      }
      if (t.style != null && typeof t.style != "object") throw Error(d(62));
    }
  }
  function dt(e, t) {
    if (e.indexOf("-") === -1) return typeof t.is == "string";
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var Vt = null;
  function Hn(e) {
    return (
      (e = e.target || e.srcElement || window),
      e.correspondingUseElement && (e = e.correspondingUseElement),
      e.nodeType === 3 ? e.parentNode : e
    );
  }
  var Wn = null,
    tn = null,
    Mn = null;
  function Hl(e) {
    if ((e = Ml(e))) {
      if (typeof Wn != "function") throw Error(d(280));
      var t = e.stateNode;
      t && ((t = uo(t)), Wn(e.stateNode, e.type, t));
    }
  }
  function Wl(e) {
    tn ? (Mn ? Mn.push(e) : (Mn = [e])) : (tn = e);
  }
  function Ul() {
    if (tn) {
      var e = tn,
        t = Mn;
      if (((Mn = tn = null), Hl(e), t)) for (e = 0; e < t.length; e++) Hl(t[e]);
    }
  }
  function Jr(e, t) {
    return e(t);
  }
  function Vl() {}
  var wr = !1;
  function Bl(e, t, n) {
    if (wr) return e(t, n);
    wr = !0;
    try {
      return Jr(e, t, n);
    } finally {
      ((wr = !1), (tn !== null || Mn !== null) && (Vl(), Ul()));
    }
  }
  function Bt(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var r = uo(n);
    if (r === null) return null;
    n = r[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        ((r = !r.disabled) ||
          ((e = e.type),
          (r = !(
            e === "button" ||
            e === "input" ||
            e === "select" ||
            e === "textarea"
          ))),
          (e = !r));
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (n && typeof n != "function") throw Error(d(231, t, typeof n));
    return n;
  }
  var el = !1;
  if ($)
    try {
      var Un = {};
      (Object.defineProperty(Un, "passive", {
        get: function () {
          el = !0;
        },
      }),
        window.addEventListener("test", Un, Un),
        window.removeEventListener("test", Un, Un));
    } catch {
      el = !1;
    }
  function tl(e, t, n, r, l, o, i, f, p) {
    var S = Array.prototype.slice.call(arguments, 3);
    try {
      t.apply(n, S);
    } catch (b) {
      this.onError(b);
    }
  }
  var sr = !1,
    kr = null,
    Sr = !1,
    nl = null,
    qo = {
      onError: function (e) {
        ((sr = !0), (kr = e));
      },
    };
  function Jo(e, t, n, r, l, o, i, f, p) {
    ((sr = !1), (kr = null), tl.apply(qo, arguments));
  }
  function ei(e, t, n, r, l, o, i, f, p) {
    if ((Jo.apply(this, arguments), sr)) {
      if (sr) {
        var S = kr;
        ((sr = !1), (kr = null));
      } else throw Error(d(198));
      Sr || ((Sr = !0), (nl = S));
    }
  }
  function pn(e) {
    var t = e,
      n = e;
    if (e.alternate) for (; t.return;) t = t.return;
    else {
      e = t;
      do ((t = e), (t.flags & 4098) !== 0 && (n = t.return), (e = t.return));
      while (e);
    }
    return t.tag === 3 ? n : null;
  }
  function Nr(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (
        (t === null && ((e = e.alternate), e !== null && (t = e.memoizedState)),
        t !== null)
      )
        return t.dehydrated;
    }
    return null;
  }
  function rl(e) {
    if (pn(e) !== e) throw Error(d(188));
  }
  function Xl(e) {
    var t = e.alternate;
    if (!t) {
      if (((t = pn(e)), t === null)) throw Error(d(188));
      return t !== e ? null : e;
    }
    for (var n = e, r = t; ;) {
      var l = n.return;
      if (l === null) break;
      var o = l.alternate;
      if (o === null) {
        if (((r = l.return), r !== null)) {
          n = r;
          continue;
        }
        break;
      }
      if (l.child === o.child) {
        for (o = l.child; o;) {
          if (o === n) return (rl(l), e);
          if (o === r) return (rl(l), t);
          o = o.sibling;
        }
        throw Error(d(188));
      }
      if (n.return !== r.return) ((n = l), (r = o));
      else {
        for (var i = !1, f = l.child; f;) {
          if (f === n) {
            ((i = !0), (n = l), (r = o));
            break;
          }
          if (f === r) {
            ((i = !0), (r = l), (n = o));
            break;
          }
          f = f.sibling;
        }
        if (!i) {
          for (f = o.child; f;) {
            if (f === n) {
              ((i = !0), (n = o), (r = l));
              break;
            }
            if (f === r) {
              ((i = !0), (r = o), (n = l));
              break;
            }
            f = f.sibling;
          }
          if (!i) throw Error(d(189));
        }
      }
      if (n.alternate !== r) throw Error(d(190));
    }
    if (n.tag !== 3) throw Error(d(188));
    return n.stateNode.current === n ? e : t;
  }
  function ll(e) {
    return ((e = Xl(e)), e !== null ? ol(e) : null);
  }
  function ol(e) {
    if (e.tag === 5 || e.tag === 6) return e;
    for (e = e.child; e !== null;) {
      var t = ol(e);
      if (t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  var il = a.unstable_scheduleCallback,
    sl = a.unstable_cancelCallback,
    Yl = a.unstable_shouldYield,
    Ql = a.unstable_requestPaint,
    w = a.unstable_now,
    E = a.unstable_getCurrentPriorityLevel,
    A = a.unstable_ImmediatePriority,
    se = a.unstable_UserBlockingPriority,
    H = a.unstable_NormalPriority,
    je = a.unstable_LowPriority,
    Ee = a.unstable_IdlePriority,
    ke = null,
    _e = null;
  function Se(e) {
    if (_e && typeof _e.onCommitFiberRoot == "function")
      try {
        _e.onCommitFiberRoot(ke, e, void 0, (e.current.flags & 128) === 128);
      } catch {}
  }
  var Be = Math.clz32 ? Math.clz32 : Ae,
    Ke = Math.log,
    q = Math.LN2;
  function Ae(e) {
    return ((e >>>= 0), e === 0 ? 32 : (31 - ((Ke(e) / q) | 0)) | 0);
  }
  var Ne = 64,
    Ge = 4194304;
  function me(e) {
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 4194240;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return e & 130023424;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 1073741824;
      default:
        return e;
    }
  }
  function Ie(e, t) {
    var n = e.pendingLanes;
    if (n === 0) return 0;
    var r = 0,
      l = e.suspendedLanes,
      o = e.pingedLanes,
      i = n & 268435455;
    if (i !== 0) {
      var f = i & ~l;
      f !== 0 ? (r = me(f)) : ((o &= i), o !== 0 && (r = me(o)));
    } else ((i = n & ~l), i !== 0 ? (r = me(i)) : o !== 0 && (r = me(o)));
    if (r === 0) return 0;
    if (
      t !== 0 &&
      t !== r &&
      (t & l) === 0 &&
      ((l = r & -r), (o = t & -t), l >= o || (l === 16 && (o & 4194240) !== 0))
    )
      return t;
    if (((r & 4) !== 0 && (r |= n & 16), (t = e.entangledLanes), t !== 0))
      for (e = e.entanglements, t &= r; 0 < t;)
        ((n = 31 - Be(t)), (l = 1 << n), (r |= e[n]), (t &= ~l));
    return r;
  }
  function Xe(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
        return t + 250;
      case 8:
      case 16:
      case 32:
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return -1;
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function Qe(e, t) {
    for (
      var n = e.suspendedLanes,
        r = e.pingedLanes,
        l = e.expirationTimes,
        o = e.pendingLanes;
      0 < o;
    ) {
      var i = 31 - Be(o),
        f = 1 << i,
        p = l[i];
      (p === -1
        ? ((f & n) === 0 || (f & r) !== 0) && (l[i] = Xe(f, t))
        : p <= t && (e.expiredLanes |= f),
        (o &= ~f));
    }
  }
  function ft(e) {
    return (
      (e = e.pendingLanes & -1073741825),
      e !== 0 ? e : e & 1073741824 ? 1073741824 : 0
    );
  }
  function Je() {
    var e = Ne;
    return ((Ne <<= 1), (Ne & 4194240) === 0 && (Ne = 64), e);
  }
  function xe(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Le(e, t, n) {
    ((e.pendingLanes |= t),
      t !== 536870912 && ((e.suspendedLanes = 0), (e.pingedLanes = 0)),
      (e = e.eventTimes),
      (t = 31 - Be(t)),
      (e[t] = n));
  }
  function nn(e, t) {
    var n = e.pendingLanes & ~t;
    ((e.pendingLanes = t),
      (e.suspendedLanes = 0),
      (e.pingedLanes = 0),
      (e.expiredLanes &= t),
      (e.mutableReadLanes &= t),
      (e.entangledLanes &= t),
      (t = e.entanglements));
    var r = e.eventTimes;
    for (e = e.expirationTimes; 0 < n;) {
      var l = 31 - Be(n),
        o = 1 << l;
      ((t[l] = 0), (r[l] = -1), (e[l] = -1), (n &= ~o));
    }
  }
  function Ft(e, t) {
    var n = (e.entangledLanes |= t);
    for (e = e.entanglements; n;) {
      var r = 31 - Be(n),
        l = 1 << r;
      ((l & t) | (e[r] & t) && (e[r] |= t), (n &= ~l));
    }
  }
  var oe = 0;
  function at(e) {
    return (
      (e &= -e),
      1 < e ? (4 < e ? ((e & 268435455) !== 0 ? 16 : 536870912) : 4) : 1
    );
  }
  var It,
    Cr,
    al,
    ul,
    cl,
    Mr = !1,
    jr = [],
    mn = null,
    kt = null,
    Ce = null,
    gt = new Map(),
    St = new Map(),
    rn = [],
    dl =
      "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(
        " ",
      );
  function Er(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        mn = null;
        break;
      case "dragenter":
      case "dragleave":
        kt = null;
        break;
      case "mouseover":
      case "mouseout":
        Ce = null;
        break;
      case "pointerover":
      case "pointerout":
        gt.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        St.delete(t.pointerId);
    }
  }
  function Xt(e, t, n, r, l, o) {
    return e === null || e.nativeEvent !== o
      ? ((e = {
          blockedOn: t,
          domEventName: n,
          eventSystemFlags: r,
          nativeEvent: o,
          targetContainers: [l],
        }),
        t !== null && ((t = Ml(t)), t !== null && Cr(t)),
        e)
      : ((e.eventSystemFlags |= r),
        (t = e.targetContainers),
        l !== null && t.indexOf(l) === -1 && t.push(l),
        e);
  }
  function ti(e, t, n, r, l) {
    switch (t) {
      case "focusin":
        return ((mn = Xt(mn, e, t, n, r, l)), !0);
      case "dragenter":
        return ((kt = Xt(kt, e, t, n, r, l)), !0);
      case "mouseover":
        return ((Ce = Xt(Ce, e, t, n, r, l)), !0);
      case "pointerover":
        var o = l.pointerId;
        return (gt.set(o, Xt(gt.get(o) || null, e, t, n, r, l)), !0);
      case "gotpointercapture":
        return (
          (o = l.pointerId),
          St.set(o, Xt(St.get(o) || null, e, t, n, r, l)),
          !0
        );
    }
    return !1;
  }
  function Kl(e) {
    var t = ar(e.target);
    if (t !== null) {
      var n = pn(t);
      if (n !== null) {
        if (((t = n.tag), t === 13)) {
          if (((t = Nr(n)), t !== null)) {
            ((e.blockedOn = t),
              cl(e.priority, function () {
                al(n);
              }));
            return;
          }
        } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function Yt(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length;) {
      var n = li(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var r = new n.constructor(n.type, n);
        ((Vt = r), n.target.dispatchEvent(r), (Vt = null));
      } else return ((t = Ml(n)), t !== null && Cr(t), (e.blockedOn = n), !1);
      t.shift();
    }
    return !0;
  }
  function Nt(e, t, n) {
    Yt(e) && n.delete(t);
  }
  function ni() {
    ((Mr = !1),
      mn !== null && Yt(mn) && (mn = null),
      kt !== null && Yt(kt) && (kt = null),
      Ce !== null && Yt(Ce) && (Ce = null),
      gt.forEach(Nt),
      St.forEach(Nt));
  }
  function fl(e, t) {
    e.blockedOn === t &&
      ((e.blockedOn = null),
      Mr ||
        ((Mr = !0),
        a.unstable_scheduleCallback(a.unstable_NormalPriority, ni)));
  }
  function pl(e) {
    function t(l) {
      return fl(l, e);
    }
    if (0 < jr.length) {
      fl(jr[0], e);
      for (var n = 1; n < jr.length; n++) {
        var r = jr[n];
        r.blockedOn === e && (r.blockedOn = null);
      }
    }
    for (
      mn !== null && fl(mn, e),
        kt !== null && fl(kt, e),
        Ce !== null && fl(Ce, e),
        gt.forEach(t),
        St.forEach(t),
        n = 0;
      n < rn.length;
      n++
    )
      ((r = rn[n]), r.blockedOn === e && (r.blockedOn = null));
    for (; 0 < rn.length && ((n = rn[0]), n.blockedOn === null);)
      (Kl(n), n.blockedOn === null && rn.shift());
  }
  var br = Z.ReactCurrentBatchConfig,
    Gl = !0;
  function _c(e, t, n, r) {
    var l = oe,
      o = br.transition;
    br.transition = null;
    try {
      ((oe = 1), ri(e, t, n, r));
    } finally {
      ((oe = l), (br.transition = o));
    }
  }
  function Ic(e, t, n, r) {
    var l = oe,
      o = br.transition;
    br.transition = null;
    try {
      ((oe = 4), ri(e, t, n, r));
    } finally {
      ((oe = l), (br.transition = o));
    }
  }
  function ri(e, t, n, r) {
    if (Gl) {
      var l = li(e, t, n, r);
      if (l === null) (ki(e, t, r, Zl, n), Er(e, r));
      else if (ti(l, e, t, n, r)) r.stopPropagation();
      else if ((Er(e, r), t & 4 && -1 < dl.indexOf(e))) {
        for (; l !== null;) {
          var o = Ml(l);
          if (
            (o !== null && It(o),
            (o = li(e, t, n, r)),
            o === null && ki(e, t, r, Zl, n),
            o === l)
          )
            break;
          l = o;
        }
        l !== null && r.stopPropagation();
      } else ki(e, t, r, null, n);
    }
  }
  var Zl = null;
  function li(e, t, n, r) {
    if (((Zl = null), (e = Hn(r)), (e = ar(e)), e !== null))
      if (((t = pn(e)), t === null)) e = null;
      else if (((n = t.tag), n === 13)) {
        if (((e = Nr(t)), e !== null)) return e;
        e = null;
      } else if (n === 3) {
        if (t.stateNode.current.memoizedState.isDehydrated)
          return t.tag === 3 ? t.stateNode.containerInfo : null;
        e = null;
      } else t !== e && (e = null);
    return ((Zl = e), null);
  }
  function Us(e) {
    switch (e) {
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 1;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "toggle":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 4;
      case "message":
        switch (E()) {
          case A:
            return 1;
          case se:
            return 4;
          case H:
          case je:
            return 16;
          case Ee:
            return 536870912;
          default:
            return 16;
        }
      default:
        return 16;
    }
  }
  var Vn = null,
    oi = null,
    ql = null;
  function Vs() {
    if (ql) return ql;
    var e,
      t = oi,
      n = t.length,
      r,
      l = "value" in Vn ? Vn.value : Vn.textContent,
      o = l.length;
    for (e = 0; e < n && t[e] === l[e]; e++);
    var i = n - e;
    for (r = 1; r <= i && t[n - r] === l[o - r]; r++);
    return (ql = l.slice(e, 1 < r ? 1 - r : void 0));
  }
  function Jl(e) {
    var t = e.keyCode;
    return (
      "charCode" in e
        ? ((e = e.charCode), e === 0 && t === 13 && (e = 13))
        : (e = t),
      e === 10 && (e = 13),
      32 <= e || e === 13 ? e : 0
    );
  }
  function eo() {
    return !0;
  }
  function Bs() {
    return !1;
  }
  function Qt(e) {
    function t(n, r, l, o, i) {
      ((this._reactName = n),
        (this._targetInst = l),
        (this.type = r),
        (this.nativeEvent = o),
        (this.target = i),
        (this.currentTarget = null));
      for (var f in e)
        e.hasOwnProperty(f) && ((n = e[f]), (this[f] = n ? n(o) : o[f]));
      return (
        (this.isDefaultPrevented = (
          o.defaultPrevented != null ? o.defaultPrevented : o.returnValue === !1
        )
          ? eo
          : Bs),
        (this.isPropagationStopped = Bs),
        this
      );
    }
    return (
      L(t.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var n = this.nativeEvent;
          n &&
            (n.preventDefault
              ? n.preventDefault()
              : typeof n.returnValue != "unknown" && (n.returnValue = !1),
            (this.isDefaultPrevented = eo));
        },
        stopPropagation: function () {
          var n = this.nativeEvent;
          n &&
            (n.stopPropagation
              ? n.stopPropagation()
              : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0),
            (this.isPropagationStopped = eo));
        },
        persist: function () {},
        isPersistent: eo,
      }),
      t
    );
  }
  var Tr = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (e) {
        return e.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    ii = Qt(Tr),
    ml = L({}, Tr, { view: 0, detail: 0 }),
    Lc = Qt(ml),
    si,
    ai,
    hl,
    to = L({}, ml, {
      screenX: 0,
      screenY: 0,
      clientX: 0,
      clientY: 0,
      pageX: 0,
      pageY: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      getModifierState: ci,
      button: 0,
      buttons: 0,
      relatedTarget: function (e) {
        return e.relatedTarget === void 0
          ? e.fromElement === e.srcElement
            ? e.toElement
            : e.fromElement
          : e.relatedTarget;
      },
      movementX: function (e) {
        return "movementX" in e
          ? e.movementX
          : (e !== hl &&
              (hl && e.type === "mousemove"
                ? ((si = e.screenX - hl.screenX), (ai = e.screenY - hl.screenY))
                : (ai = si = 0),
              (hl = e)),
            si);
      },
      movementY: function (e) {
        return "movementY" in e ? e.movementY : ai;
      },
    }),
    Xs = Qt(to),
    Dc = L({}, to, { dataTransfer: 0 }),
    Fc = Qt(Dc),
    Ac = L({}, ml, { relatedTarget: 0 }),
    ui = Qt(Ac),
    Oc = L({}, Tr, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    $c = Qt(Oc),
    Hc = L({}, Tr, {
      clipboardData: function (e) {
        return "clipboardData" in e ? e.clipboardData : window.clipboardData;
      },
    }),
    Wc = Qt(Hc),
    Uc = L({}, Tr, { data: 0 }),
    Ys = Qt(Uc),
    Vc = {
      Esc: "Escape",
      Spacebar: " ",
      Left: "ArrowLeft",
      Up: "ArrowUp",
      Right: "ArrowRight",
      Down: "ArrowDown",
      Del: "Delete",
      Win: "OS",
      Menu: "ContextMenu",
      Apps: "ContextMenu",
      Scroll: "ScrollLock",
      MozPrintableKey: "Unidentified",
    },
    Bc = {
      8: "Backspace",
      9: "Tab",
      12: "Clear",
      13: "Enter",
      16: "Shift",
      17: "Control",
      18: "Alt",
      19: "Pause",
      20: "CapsLock",
      27: "Escape",
      32: " ",
      33: "PageUp",
      34: "PageDown",
      35: "End",
      36: "Home",
      37: "ArrowLeft",
      38: "ArrowUp",
      39: "ArrowRight",
      40: "ArrowDown",
      45: "Insert",
      46: "Delete",
      112: "F1",
      113: "F2",
      114: "F3",
      115: "F4",
      116: "F5",
      117: "F6",
      118: "F7",
      119: "F8",
      120: "F9",
      121: "F10",
      122: "F11",
      123: "F12",
      144: "NumLock",
      145: "ScrollLock",
      224: "Meta",
    },
    Xc = {
      Alt: "altKey",
      Control: "ctrlKey",
      Meta: "metaKey",
      Shift: "shiftKey",
    };
  function Yc(e) {
    var t = this.nativeEvent;
    return t.getModifierState
      ? t.getModifierState(e)
      : (e = Xc[e])
        ? !!t[e]
        : !1;
  }
  function ci() {
    return Yc;
  }
  var Qc = L({}, ml, {
      key: function (e) {
        if (e.key) {
          var t = Vc[e.key] || e.key;
          if (t !== "Unidentified") return t;
        }
        return e.type === "keypress"
          ? ((e = Jl(e)), e === 13 ? "Enter" : String.fromCharCode(e))
          : e.type === "keydown" || e.type === "keyup"
            ? Bc[e.keyCode] || "Unidentified"
            : "";
      },
      code: 0,
      location: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      repeat: 0,
      locale: 0,
      getModifierState: ci,
      charCode: function (e) {
        return e.type === "keypress" ? Jl(e) : 0;
      },
      keyCode: function (e) {
        return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
      },
      which: function (e) {
        return e.type === "keypress"
          ? Jl(e)
          : e.type === "keydown" || e.type === "keyup"
            ? e.keyCode
            : 0;
      },
    }),
    Kc = Qt(Qc),
    Gc = L({}, to, {
      pointerId: 0,
      width: 0,
      height: 0,
      pressure: 0,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0,
      pointerType: 0,
      isPrimary: 0,
    }),
    Qs = Qt(Gc),
    Zc = L({}, ml, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: ci,
    }),
    qc = Qt(Zc),
    Jc = L({}, Tr, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    ed = Qt(Jc),
    td = L({}, to, {
      deltaX: function (e) {
        return "deltaX" in e
          ? e.deltaX
          : "wheelDeltaX" in e
            ? -e.wheelDeltaX
            : 0;
      },
      deltaY: function (e) {
        return "deltaY" in e
          ? e.deltaY
          : "wheelDeltaY" in e
            ? -e.wheelDeltaY
            : "wheelDelta" in e
              ? -e.wheelDelta
              : 0;
      },
      deltaZ: 0,
      deltaMode: 0,
    }),
    nd = Qt(td),
    rd = [9, 13, 27, 32],
    di = $ && "CompositionEvent" in window,
    gl = null;
  $ && "documentMode" in document && (gl = document.documentMode);
  var ld = $ && "TextEvent" in window && !gl,
    Ks = $ && (!di || (gl && 8 < gl && 11 >= gl)),
    Gs = " ",
    Zs = !1;
  function qs(e, t) {
    switch (e) {
      case "keyup":
        return rd.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function Js(e) {
    return (
      (e = e.detail),
      typeof e == "object" && "data" in e ? e.data : null
    );
  }
  var Pr = !1;
  function od(e, t) {
    switch (e) {
      case "compositionend":
        return Js(t);
      case "keypress":
        return t.which !== 32 ? null : ((Zs = !0), Gs);
      case "textInput":
        return ((e = t.data), e === Gs && Zs ? null : e);
      default:
        return null;
    }
  }
  function id(e, t) {
    if (Pr)
      return e === "compositionend" || (!di && qs(e, t))
        ? ((e = Vs()), (ql = oi = Vn = null), (Pr = !1), e)
        : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || (t.ctrlKey && t.altKey)) {
          if (t.char && 1 < t.char.length) return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return Ks && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var sd = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0,
  };
  function ea(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!sd[e.type] : t === "textarea";
  }
  function ta(e, t, n, r) {
    (Wl(r),
      (t = io(t, "onChange")),
      0 < t.length &&
        ((n = new ii("onChange", "change", null, n, r)),
        e.push({ event: n, listeners: t })));
  }
  var vl = null,
    yl = null;
  function ad(e) {
    xa(e, 0);
  }
  function no(e) {
    var t = Lr(e);
    if (qe(t)) return e;
  }
  function ud(e, t) {
    if (e === "change") return t;
  }
  var na = !1;
  if ($) {
    var fi;
    if ($) {
      var pi = "oninput" in document;
      if (!pi) {
        var ra = document.createElement("div");
        (ra.setAttribute("oninput", "return;"),
          (pi = typeof ra.oninput == "function"));
      }
      fi = pi;
    } else fi = !1;
    na = fi && (!document.documentMode || 9 < document.documentMode);
  }
  function la() {
    vl && (vl.detachEvent("onpropertychange", oa), (yl = vl = null));
  }
  function oa(e) {
    if (e.propertyName === "value" && no(yl)) {
      var t = [];
      (ta(t, yl, e, Hn(e)), Bl(ad, t));
    }
  }
  function cd(e, t, n) {
    e === "focusin"
      ? (la(), (vl = t), (yl = n), vl.attachEvent("onpropertychange", oa))
      : e === "focusout" && la();
  }
  function dd(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return no(yl);
  }
  function fd(e, t) {
    if (e === "click") return no(t);
  }
  function pd(e, t) {
    if (e === "input" || e === "change") return no(t);
  }
  function md(e, t) {
    return (e === t && (e !== 0 || 1 / e === 1 / t)) || (e !== e && t !== t);
  }
  var hn = typeof Object.is == "function" ? Object.is : md;
  function xl(e, t) {
    if (hn(e, t)) return !0;
    if (
      typeof e != "object" ||
      e === null ||
      typeof t != "object" ||
      t === null
    )
      return !1;
    var n = Object.keys(e),
      r = Object.keys(t);
    if (n.length !== r.length) return !1;
    for (r = 0; r < n.length; r++) {
      var l = n[r];
      if (!g.call(t, l) || !hn(e[l], t[l])) return !1;
    }
    return !0;
  }
  function ia(e) {
    for (; e && e.firstChild;) e = e.firstChild;
    return e;
  }
  function sa(e, t) {
    var n = ia(e);
    e = 0;
    for (var r; n;) {
      if (n.nodeType === 3) {
        if (((r = e + n.textContent.length), e <= t && r >= t))
          return { node: n, offset: t - e };
        e = r;
      }
      e: {
        for (; n;) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break e;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = ia(n);
    }
  }
  function aa(e, t) {
    return e && t
      ? e === t
        ? !0
        : e && e.nodeType === 3
          ? !1
          : t && t.nodeType === 3
            ? aa(e, t.parentNode)
            : "contains" in e
              ? e.contains(t)
              : e.compareDocumentPosition
                ? !!(e.compareDocumentPosition(t) & 16)
                : !1
      : !1;
  }
  function ua() {
    for (var e = window, t = We(); t instanceof e.HTMLIFrameElement;) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = We(e.document);
    }
    return t;
  }
  function mi(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return (
      t &&
      ((t === "input" &&
        (e.type === "text" ||
          e.type === "search" ||
          e.type === "tel" ||
          e.type === "url" ||
          e.type === "password")) ||
        t === "textarea" ||
        e.contentEditable === "true")
    );
  }
  function hd(e) {
    var t = ua(),
      n = e.focusedElem,
      r = e.selectionRange;
    if (
      t !== n &&
      n &&
      n.ownerDocument &&
      aa(n.ownerDocument.documentElement, n)
    ) {
      if (r !== null && mi(n)) {
        if (
          ((t = r.start),
          (e = r.end),
          e === void 0 && (e = t),
          "selectionStart" in n)
        )
          ((n.selectionStart = t),
            (n.selectionEnd = Math.min(e, n.value.length)));
        else if (
          ((e = ((t = n.ownerDocument || document) && t.defaultView) || window),
          e.getSelection)
        ) {
          e = e.getSelection();
          var l = n.textContent.length,
            o = Math.min(r.start, l);
          ((r = r.end === void 0 ? o : Math.min(r.end, l)),
            !e.extend && o > r && ((l = r), (r = o), (o = l)),
            (l = sa(n, o)));
          var i = sa(n, r);
          l &&
            i &&
            (e.rangeCount !== 1 ||
              e.anchorNode !== l.node ||
              e.anchorOffset !== l.offset ||
              e.focusNode !== i.node ||
              e.focusOffset !== i.offset) &&
            ((t = t.createRange()),
            t.setStart(l.node, l.offset),
            e.removeAllRanges(),
            o > r
              ? (e.addRange(t), e.extend(i.node, i.offset))
              : (t.setEnd(i.node, i.offset), e.addRange(t)));
        }
      }
      for (t = [], e = n; (e = e.parentNode);)
        e.nodeType === 1 &&
          t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
      for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++)
        ((e = t[n]),
          (e.element.scrollLeft = e.left),
          (e.element.scrollTop = e.top));
    }
  }
  var gd = $ && "documentMode" in document && 11 >= document.documentMode,
    zr = null,
    hi = null,
    wl = null,
    gi = !1;
  function ca(e, t, n) {
    var r =
      n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    gi ||
      zr == null ||
      zr !== We(r) ||
      ((r = zr),
      "selectionStart" in r && mi(r)
        ? (r = { start: r.selectionStart, end: r.selectionEnd })
        : ((r = (
            (r.ownerDocument && r.ownerDocument.defaultView) ||
            window
          ).getSelection()),
          (r = {
            anchorNode: r.anchorNode,
            anchorOffset: r.anchorOffset,
            focusNode: r.focusNode,
            focusOffset: r.focusOffset,
          })),
      (wl && xl(wl, r)) ||
        ((wl = r),
        (r = io(hi, "onSelect")),
        0 < r.length &&
          ((t = new ii("onSelect", "select", null, t, n)),
          e.push({ event: t, listeners: r }),
          (t.target = zr))));
  }
  function ro(e, t) {
    var n = {};
    return (
      (n[e.toLowerCase()] = t.toLowerCase()),
      (n["Webkit" + e] = "webkit" + t),
      (n["Moz" + e] = "moz" + t),
      n
    );
  }
  var Rr = {
      animationend: ro("Animation", "AnimationEnd"),
      animationiteration: ro("Animation", "AnimationIteration"),
      animationstart: ro("Animation", "AnimationStart"),
      transitionend: ro("Transition", "TransitionEnd"),
    },
    vi = {},
    da = {};
  $ &&
    ((da = document.createElement("div").style),
    "AnimationEvent" in window ||
      (delete Rr.animationend.animation,
      delete Rr.animationiteration.animation,
      delete Rr.animationstart.animation),
    "TransitionEvent" in window || delete Rr.transitionend.transition);
  function lo(e) {
    if (vi[e]) return vi[e];
    if (!Rr[e]) return e;
    var t = Rr[e],
      n;
    for (n in t) if (t.hasOwnProperty(n) && n in da) return (vi[e] = t[n]);
    return e;
  }
  var fa = lo("animationend"),
    pa = lo("animationiteration"),
    ma = lo("animationstart"),
    ha = lo("transitionend"),
    ga = new Map(),
    va =
      "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
        " ",
      );
  function Bn(e, t) {
    (ga.set(e, t), h(t, [e]));
  }
  for (var yi = 0; yi < va.length; yi++) {
    var xi = va[yi],
      vd = xi.toLowerCase(),
      yd = xi[0].toUpperCase() + xi.slice(1);
    Bn(vd, "on" + yd);
  }
  (Bn(fa, "onAnimationEnd"),
    Bn(pa, "onAnimationIteration"),
    Bn(ma, "onAnimationStart"),
    Bn("dblclick", "onDoubleClick"),
    Bn("focusin", "onFocus"),
    Bn("focusout", "onBlur"),
    Bn(ha, "onTransitionEnd"),
    I("onMouseEnter", ["mouseout", "mouseover"]),
    I("onMouseLeave", ["mouseout", "mouseover"]),
    I("onPointerEnter", ["pointerout", "pointerover"]),
    I("onPointerLeave", ["pointerout", "pointerover"]),
    h(
      "onChange",
      "change click focusin focusout input keydown keyup selectionchange".split(
        " ",
      ),
    ),
    h(
      "onSelect",
      "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
        " ",
      ),
    ),
    h("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]),
    h(
      "onCompositionEnd",
      "compositionend focusout keydown keypress keyup mousedown".split(" "),
    ),
    h(
      "onCompositionStart",
      "compositionstart focusout keydown keypress keyup mousedown".split(" "),
    ),
    h(
      "onCompositionUpdate",
      "compositionupdate focusout keydown keypress keyup mousedown".split(" "),
    ));
  var kl =
      "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " ",
      ),
    xd = new Set(
      "cancel close invalid load scroll toggle".split(" ").concat(kl),
    );
  function ya(e, t, n) {
    var r = e.type || "unknown-event";
    ((e.currentTarget = n), ei(r, t, void 0, e), (e.currentTarget = null));
  }
  function xa(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var r = e[n],
        l = r.event;
      r = r.listeners;
      e: {
        var o = void 0;
        if (t)
          for (var i = r.length - 1; 0 <= i; i--) {
            var f = r[i],
              p = f.instance,
              S = f.currentTarget;
            if (((f = f.listener), p !== o && l.isPropagationStopped()))
              break e;
            (ya(l, f, S), (o = p));
          }
        else
          for (i = 0; i < r.length; i++) {
            if (
              ((f = r[i]),
              (p = f.instance),
              (S = f.currentTarget),
              (f = f.listener),
              p !== o && l.isPropagationStopped())
            )
              break e;
            (ya(l, f, S), (o = p));
          }
      }
    }
    if (Sr) throw ((e = nl), (Sr = !1), (nl = null), e);
  }
  function et(e, t) {
    var n = t[Ei];
    n === void 0 && (n = t[Ei] = new Set());
    var r = e + "__bubble";
    n.has(r) || (wa(t, e, 2, !1), n.add(r));
  }
  function wi(e, t, n) {
    var r = 0;
    (t && (r |= 4), wa(n, e, r, t));
  }
  var oo = "_reactListening" + Math.random().toString(36).slice(2);
  function Sl(e) {
    if (!e[oo]) {
      ((e[oo] = !0),
        N.forEach(function (n) {
          n !== "selectionchange" && (xd.has(n) || wi(n, !1, e), wi(n, !0, e));
        }));
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[oo] || ((t[oo] = !0), wi("selectionchange", !1, t));
    }
  }
  function wa(e, t, n, r) {
    switch (Us(t)) {
      case 1:
        var l = _c;
        break;
      case 4:
        l = Ic;
        break;
      default:
        l = ri;
    }
    ((n = l.bind(null, t, n, e)),
      (l = void 0),
      !el ||
        (t !== "touchstart" && t !== "touchmove" && t !== "wheel") ||
        (l = !0),
      r
        ? l !== void 0
          ? e.addEventListener(t, n, { capture: !0, passive: l })
          : e.addEventListener(t, n, !0)
        : l !== void 0
          ? e.addEventListener(t, n, { passive: l })
          : e.addEventListener(t, n, !1));
  }
  function ki(e, t, n, r, l) {
    var o = r;
    if ((t & 1) === 0 && (t & 2) === 0 && r !== null)
      e: for (;;) {
        if (r === null) return;
        var i = r.tag;
        if (i === 3 || i === 4) {
          var f = r.stateNode.containerInfo;
          if (f === l || (f.nodeType === 8 && f.parentNode === l)) break;
          if (i === 4)
            for (i = r.return; i !== null;) {
              var p = i.tag;
              if (
                (p === 3 || p === 4) &&
                ((p = i.stateNode.containerInfo),
                p === l || (p.nodeType === 8 && p.parentNode === l))
              )
                return;
              i = i.return;
            }
          for (; f !== null;) {
            if (((i = ar(f)), i === null)) return;
            if (((p = i.tag), p === 5 || p === 6)) {
              r = o = i;
              continue e;
            }
            f = f.parentNode;
          }
        }
        r = r.return;
      }
    Bl(function () {
      var S = o,
        b = Hn(n),
        P = [];
      e: {
        var j = ga.get(e);
        if (j !== void 0) {
          var U = ii,
            Q = e;
          switch (e) {
            case "keypress":
              if (Jl(n) === 0) break e;
            case "keydown":
            case "keyup":
              U = Kc;
              break;
            case "focusin":
              ((Q = "focus"), (U = ui));
              break;
            case "focusout":
              ((Q = "blur"), (U = ui));
              break;
            case "beforeblur":
            case "afterblur":
              U = ui;
              break;
            case "click":
              if (n.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              U = Xs;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              U = Fc;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              U = qc;
              break;
            case fa:
            case pa:
            case ma:
              U = $c;
              break;
            case ha:
              U = ed;
              break;
            case "scroll":
              U = Lc;
              break;
            case "wheel":
              U = nd;
              break;
            case "copy":
            case "cut":
            case "paste":
              U = Wc;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              U = Qs;
          }
          var G = (t & 4) !== 0,
            ut = !G && e === "scroll",
            x = G ? (j !== null ? j + "Capture" : null) : j;
          G = [];
          for (var m = S, k; m !== null;) {
            k = m;
            var D = k.stateNode;
            if (
              (k.tag === 5 &&
                D !== null &&
                ((k = D),
                x !== null &&
                  ((D = Bt(m, x)), D != null && G.push(Nl(m, D, k)))),
              ut)
            )
              break;
            m = m.return;
          }
          0 < G.length &&
            ((j = new U(j, Q, null, n, b)), P.push({ event: j, listeners: G }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (
            ((j = e === "mouseover" || e === "pointerover"),
            (U = e === "mouseout" || e === "pointerout"),
            j &&
              n !== Vt &&
              (Q = n.relatedTarget || n.fromElement) &&
              (ar(Q) || Q[zn]))
          )
            break e;
          if (
            (U || j) &&
            ((j =
              b.window === b
                ? b
                : (j = b.ownerDocument)
                  ? j.defaultView || j.parentWindow
                  : window),
            U
              ? ((Q = n.relatedTarget || n.toElement),
                (U = S),
                (Q = Q ? ar(Q) : null),
                Q !== null &&
                  ((ut = pn(Q)), Q !== ut || (Q.tag !== 5 && Q.tag !== 6)) &&
                  (Q = null))
              : ((U = null), (Q = S)),
            U !== Q)
          ) {
            if (
              ((G = Xs),
              (D = "onMouseLeave"),
              (x = "onMouseEnter"),
              (m = "mouse"),
              (e === "pointerout" || e === "pointerover") &&
                ((G = Qs),
                (D = "onPointerLeave"),
                (x = "onPointerEnter"),
                (m = "pointer")),
              (ut = U == null ? j : Lr(U)),
              (k = Q == null ? j : Lr(Q)),
              (j = new G(D, m + "leave", U, n, b)),
              (j.target = ut),
              (j.relatedTarget = k),
              (D = null),
              ar(b) === S &&
                ((G = new G(x, m + "enter", Q, n, b)),
                (G.target = k),
                (G.relatedTarget = ut),
                (D = G)),
              (ut = D),
              U && Q)
            )
              t: {
                for (G = U, x = Q, m = 0, k = G; k; k = _r(k)) m++;
                for (k = 0, D = x; D; D = _r(D)) k++;
                for (; 0 < m - k;) ((G = _r(G)), m--);
                for (; 0 < k - m;) ((x = _r(x)), k--);
                for (; m--;) {
                  if (G === x || (x !== null && G === x.alternate)) break t;
                  ((G = _r(G)), (x = _r(x)));
                }
                G = null;
              }
            else G = null;
            (U !== null && ka(P, j, U, G, !1),
              Q !== null && ut !== null && ka(P, ut, Q, G, !0));
          }
        }
        e: {
          if (
            ((j = S ? Lr(S) : window),
            (U = j.nodeName && j.nodeName.toLowerCase()),
            U === "select" || (U === "input" && j.type === "file"))
          )
            var J = ud;
          else if (ea(j))
            if (na) J = pd;
            else {
              J = dd;
              var ae = cd;
            }
          else
            (U = j.nodeName) &&
              U.toLowerCase() === "input" &&
              (j.type === "checkbox" || j.type === "radio") &&
              (J = fd);
          if (J && (J = J(e, S))) {
            ta(P, J, n, b);
            break e;
          }
          (ae && ae(e, j, S),
            e === "focusout" &&
              (ae = j._wrapperState) &&
              ae.controlled &&
              j.type === "number" &&
              B(j, "number", j.value));
        }
        switch (((ae = S ? Lr(S) : window), e)) {
          case "focusin":
            (ea(ae) || ae.contentEditable === "true") &&
              ((zr = ae), (hi = S), (wl = null));
            break;
          case "focusout":
            wl = hi = zr = null;
            break;
          case "mousedown":
            gi = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            ((gi = !1), ca(P, n, b));
            break;
          case "selectionchange":
            if (gd) break;
          case "keydown":
          case "keyup":
            ca(P, n, b);
        }
        var ue;
        if (di)
          e: {
            switch (e) {
              case "compositionstart":
                var he = "onCompositionStart";
                break e;
              case "compositionend":
                he = "onCompositionEnd";
                break e;
              case "compositionupdate":
                he = "onCompositionUpdate";
                break e;
            }
            he = void 0;
          }
        else
          Pr
            ? qs(e, n) && (he = "onCompositionEnd")
            : e === "keydown" &&
              n.keyCode === 229 &&
              (he = "onCompositionStart");
        (he &&
          (Ks &&
            n.locale !== "ko" &&
            (Pr || he !== "onCompositionStart"
              ? he === "onCompositionEnd" && Pr && (ue = Vs())
              : ((Vn = b),
                (oi = "value" in Vn ? Vn.value : Vn.textContent),
                (Pr = !0))),
          (ae = io(S, he)),
          0 < ae.length &&
            ((he = new Ys(he, e, null, n, b)),
            P.push({ event: he, listeners: ae }),
            ue
              ? (he.data = ue)
              : ((ue = Js(n)), ue !== null && (he.data = ue)))),
          (ue = ld ? od(e, n) : id(e, n)) &&
            ((S = io(S, "onBeforeInput")),
            0 < S.length &&
              ((b = new Ys("onBeforeInput", "beforeinput", null, n, b)),
              P.push({ event: b, listeners: S }),
              (b.data = ue))));
      }
      xa(P, t);
    });
  }
  function Nl(e, t, n) {
    return { instance: e, listener: t, currentTarget: n };
  }
  function io(e, t) {
    for (var n = t + "Capture", r = []; e !== null;) {
      var l = e,
        o = l.stateNode;
      (l.tag === 5 &&
        o !== null &&
        ((l = o),
        (o = Bt(e, n)),
        o != null && r.unshift(Nl(e, o, l)),
        (o = Bt(e, t)),
        o != null && r.push(Nl(e, o, l))),
        (e = e.return));
    }
    return r;
  }
  function _r(e) {
    if (e === null) return null;
    do e = e.return;
    while (e && e.tag !== 5);
    return e || null;
  }
  function ka(e, t, n, r, l) {
    for (var o = t._reactName, i = []; n !== null && n !== r;) {
      var f = n,
        p = f.alternate,
        S = f.stateNode;
      if (p !== null && p === r) break;
      (f.tag === 5 &&
        S !== null &&
        ((f = S),
        l
          ? ((p = Bt(n, o)), p != null && i.unshift(Nl(n, p, f)))
          : l || ((p = Bt(n, o)), p != null && i.push(Nl(n, p, f)))),
        (n = n.return));
    }
    i.length !== 0 && e.push({ event: t, listeners: i });
  }
  var wd = /\r\n?/g,
    kd = /\u0000|\uFFFD/g;
  function Sa(e) {
    return (typeof e == "string" ? e : "" + e)
      .replace(
        wd,
        `
`,
      )
      .replace(kd, "");
  }
  function so(e, t, n) {
    if (((t = Sa(t)), Sa(e) !== t && n)) throw Error(d(425));
  }
  function ao() {}
  var Si = null,
    Ni = null;
  function Ci(e, t) {
    return (
      e === "textarea" ||
      e === "noscript" ||
      typeof t.children == "string" ||
      typeof t.children == "number" ||
      (typeof t.dangerouslySetInnerHTML == "object" &&
        t.dangerouslySetInnerHTML !== null &&
        t.dangerouslySetInnerHTML.__html != null)
    );
  }
  var Mi = typeof setTimeout == "function" ? setTimeout : void 0,
    Sd = typeof clearTimeout == "function" ? clearTimeout : void 0,
    Na = typeof Promise == "function" ? Promise : void 0,
    Nd =
      typeof queueMicrotask == "function"
        ? queueMicrotask
        : typeof Na < "u"
          ? function (e) {
              return Na.resolve(null).then(e).catch(Cd);
            }
          : Mi;
  function Cd(e) {
    setTimeout(function () {
      throw e;
    });
  }
  function ji(e, t) {
    var n = t,
      r = 0;
    do {
      var l = n.nextSibling;
      if ((e.removeChild(n), l && l.nodeType === 8))
        if (((n = l.data), n === "/$")) {
          if (r === 0) {
            (e.removeChild(l), pl(t));
            return;
          }
          r--;
        } else (n !== "$" && n !== "$?" && n !== "$!") || r++;
      n = l;
    } while (n);
    pl(t);
  }
  function Xn(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (((t = e.data), t === "$" || t === "$!" || t === "$?")) break;
        if (t === "/$") return null;
      }
    }
    return e;
  }
  function Ca(e) {
    e = e.previousSibling;
    for (var t = 0; e;) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "$" || n === "$!" || n === "$?") {
          if (t === 0) return e;
          t--;
        } else n === "/$" && t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  var Ir = Math.random().toString(36).slice(2),
    jn = "__reactFiber$" + Ir,
    Cl = "__reactProps$" + Ir,
    zn = "__reactContainer$" + Ir,
    Ei = "__reactEvents$" + Ir,
    Md = "__reactListeners$" + Ir,
    jd = "__reactHandles$" + Ir;
  function ar(e) {
    var t = e[jn];
    if (t) return t;
    for (var n = e.parentNode; n;) {
      if ((t = n[zn] || n[jn])) {
        if (
          ((n = t.alternate),
          t.child !== null || (n !== null && n.child !== null))
        )
          for (e = Ca(e); e !== null;) {
            if ((n = e[jn])) return n;
            e = Ca(e);
          }
        return t;
      }
      ((e = n), (n = e.parentNode));
    }
    return null;
  }
  function Ml(e) {
    return (
      (e = e[jn] || e[zn]),
      !e || (e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3)
        ? null
        : e
    );
  }
  function Lr(e) {
    if (e.tag === 5 || e.tag === 6) return e.stateNode;
    throw Error(d(33));
  }
  function uo(e) {
    return e[Cl] || null;
  }
  var bi = [],
    Dr = -1;
  function Yn(e) {
    return { current: e };
  }
  function tt(e) {
    0 > Dr || ((e.current = bi[Dr]), (bi[Dr] = null), Dr--);
  }
  function Ze(e, t) {
    (Dr++, (bi[Dr] = e.current), (e.current = t));
  }
  var Qn = {},
    Tt = Yn(Qn),
    At = Yn(!1),
    ur = Qn;
  function Fr(e, t) {
    var n = e.type.contextTypes;
    if (!n) return Qn;
    var r = e.stateNode;
    if (r && r.__reactInternalMemoizedUnmaskedChildContext === t)
      return r.__reactInternalMemoizedMaskedChildContext;
    var l = {},
      o;
    for (o in n) l[o] = t[o];
    return (
      r &&
        ((e = e.stateNode),
        (e.__reactInternalMemoizedUnmaskedChildContext = t),
        (e.__reactInternalMemoizedMaskedChildContext = l)),
      l
    );
  }
  function Ot(e) {
    return ((e = e.childContextTypes), e != null);
  }
  function co() {
    (tt(At), tt(Tt));
  }
  function Ma(e, t, n) {
    if (Tt.current !== Qn) throw Error(d(168));
    (Ze(Tt, t), Ze(At, n));
  }
  function ja(e, t, n) {
    var r = e.stateNode;
    if (((t = t.childContextTypes), typeof r.getChildContext != "function"))
      return n;
    r = r.getChildContext();
    for (var l in r) if (!(l in t)) throw Error(d(108, Te(e) || "Unknown", l));
    return L({}, n, r);
  }
  function fo(e) {
    return (
      (e =
        ((e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext) ||
        Qn),
      (ur = Tt.current),
      Ze(Tt, e),
      Ze(At, At.current),
      !0
    );
  }
  function Ea(e, t, n) {
    var r = e.stateNode;
    if (!r) throw Error(d(169));
    (n
      ? ((e = ja(e, t, ur)),
        (r.__reactInternalMemoizedMergedChildContext = e),
        tt(At),
        tt(Tt),
        Ze(Tt, e))
      : tt(At),
      Ze(At, n));
  }
  var Rn = null,
    po = !1,
    Ti = !1;
  function ba(e) {
    Rn === null ? (Rn = [e]) : Rn.push(e);
  }
  function Ed(e) {
    ((po = !0), ba(e));
  }
  function Kn() {
    if (!Ti && Rn !== null) {
      Ti = !0;
      var e = 0,
        t = oe;
      try {
        var n = Rn;
        for (oe = 1; e < n.length; e++) {
          var r = n[e];
          do r = r(!0);
          while (r !== null);
        }
        ((Rn = null), (po = !1));
      } catch (l) {
        throw (Rn !== null && (Rn = Rn.slice(e + 1)), il(A, Kn), l);
      } finally {
        ((oe = t), (Ti = !1));
      }
    }
    return null;
  }
  var Ar = [],
    Or = 0,
    mo = null,
    ho = 0,
    ln = [],
    on = 0,
    cr = null,
    _n = 1,
    In = "";
  function dr(e, t) {
    ((Ar[Or++] = ho), (Ar[Or++] = mo), (mo = e), (ho = t));
  }
  function Ta(e, t, n) {
    ((ln[on++] = _n), (ln[on++] = In), (ln[on++] = cr), (cr = e));
    var r = _n;
    e = In;
    var l = 32 - Be(r) - 1;
    ((r &= ~(1 << l)), (n += 1));
    var o = 32 - Be(t) + l;
    if (30 < o) {
      var i = l - (l % 5);
      ((o = (r & ((1 << i) - 1)).toString(32)),
        (r >>= i),
        (l -= i),
        (_n = (1 << (32 - Be(t) + l)) | (n << l) | r),
        (In = o + e));
    } else ((_n = (1 << o) | (n << l) | r), (In = e));
  }
  function Pi(e) {
    e.return !== null && (dr(e, 1), Ta(e, 1, 0));
  }
  function zi(e) {
    for (; e === mo;)
      ((mo = Ar[--Or]), (Ar[Or] = null), (ho = Ar[--Or]), (Ar[Or] = null));
    for (; e === cr;)
      ((cr = ln[--on]),
        (ln[on] = null),
        (In = ln[--on]),
        (ln[on] = null),
        (_n = ln[--on]),
        (ln[on] = null));
  }
  var Kt = null,
    Gt = null,
    nt = !1,
    gn = null;
  function Pa(e, t) {
    var n = cn(5, null, null, 0);
    ((n.elementType = "DELETED"),
      (n.stateNode = t),
      (n.return = e),
      (t = e.deletions),
      t === null ? ((e.deletions = [n]), (e.flags |= 16)) : t.push(n));
  }
  function za(e, t) {
    switch (e.tag) {
      case 5:
        var n = e.type;
        return (
          (t =
            t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase()
              ? null
              : t),
          t !== null
            ? ((e.stateNode = t), (Kt = e), (Gt = Xn(t.firstChild)), !0)
            : !1
        );
      case 6:
        return (
          (t = e.pendingProps === "" || t.nodeType !== 3 ? null : t),
          t !== null ? ((e.stateNode = t), (Kt = e), (Gt = null), !0) : !1
        );
      case 13:
        return (
          (t = t.nodeType !== 8 ? null : t),
          t !== null
            ? ((n = cr !== null ? { id: _n, overflow: In } : null),
              (e.memoizedState = {
                dehydrated: t,
                treeContext: n,
                retryLane: 1073741824,
              }),
              (n = cn(18, null, null, 0)),
              (n.stateNode = t),
              (n.return = e),
              (e.child = n),
              (Kt = e),
              (Gt = null),
              !0)
            : !1
        );
      default:
        return !1;
    }
  }
  function Ri(e) {
    return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
  }
  function _i(e) {
    if (nt) {
      var t = Gt;
      if (t) {
        var n = t;
        if (!za(e, t)) {
          if (Ri(e)) throw Error(d(418));
          t = Xn(n.nextSibling);
          var r = Kt;
          t && za(e, t)
            ? Pa(r, n)
            : ((e.flags = (e.flags & -4097) | 2), (nt = !1), (Kt = e));
        }
      } else {
        if (Ri(e)) throw Error(d(418));
        ((e.flags = (e.flags & -4097) | 2), (nt = !1), (Kt = e));
      }
    }
  }
  function Ra(e) {
    for (
      e = e.return;
      e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13;
    )
      e = e.return;
    Kt = e;
  }
  function go(e) {
    if (e !== Kt) return !1;
    if (!nt) return (Ra(e), (nt = !0), !1);
    var t;
    if (
      ((t = e.tag !== 3) &&
        !(t = e.tag !== 5) &&
        ((t = e.type),
        (t = t !== "head" && t !== "body" && !Ci(e.type, e.memoizedProps))),
      t && (t = Gt))
    ) {
      if (Ri(e)) throw (_a(), Error(d(418)));
      for (; t;) (Pa(e, t), (t = Xn(t.nextSibling)));
    }
    if ((Ra(e), e.tag === 13)) {
      if (((e = e.memoizedState), (e = e !== null ? e.dehydrated : null), !e))
        throw Error(d(317));
      e: {
        for (e = e.nextSibling, t = 0; e;) {
          if (e.nodeType === 8) {
            var n = e.data;
            if (n === "/$") {
              if (t === 0) {
                Gt = Xn(e.nextSibling);
                break e;
              }
              t--;
            } else (n !== "$" && n !== "$!" && n !== "$?") || t++;
          }
          e = e.nextSibling;
        }
        Gt = null;
      }
    } else Gt = Kt ? Xn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function _a() {
    for (var e = Gt; e;) e = Xn(e.nextSibling);
  }
  function $r() {
    ((Gt = Kt = null), (nt = !1));
  }
  function Ii(e) {
    gn === null ? (gn = [e]) : gn.push(e);
  }
  var bd = Z.ReactCurrentBatchConfig;
  function jl(e, t, n) {
    if (
      ((e = n.ref),
      e !== null && typeof e != "function" && typeof e != "object")
    ) {
      if (n._owner) {
        if (((n = n._owner), n)) {
          if (n.tag !== 1) throw Error(d(309));
          var r = n.stateNode;
        }
        if (!r) throw Error(d(147, e));
        var l = r,
          o = "" + e;
        return t !== null &&
          t.ref !== null &&
          typeof t.ref == "function" &&
          t.ref._stringRef === o
          ? t.ref
          : ((t = function (i) {
              var f = l.refs;
              i === null ? delete f[o] : (f[o] = i);
            }),
            (t._stringRef = o),
            t);
      }
      if (typeof e != "string") throw Error(d(284));
      if (!n._owner) throw Error(d(290, e));
    }
    return e;
  }
  function vo(e, t) {
    throw (
      (e = Object.prototype.toString.call(t)),
      Error(
        d(
          31,
          e === "[object Object]"
            ? "object with keys {" + Object.keys(t).join(", ") + "}"
            : e,
        ),
      )
    );
  }
  function Ia(e) {
    var t = e._init;
    return t(e._payload);
  }
  function La(e) {
    function t(x, m) {
      if (e) {
        var k = x.deletions;
        k === null ? ((x.deletions = [m]), (x.flags |= 16)) : k.push(m);
      }
    }
    function n(x, m) {
      if (!e) return null;
      for (; m !== null;) (t(x, m), (m = m.sibling));
      return null;
    }
    function r(x, m) {
      for (x = new Map(); m !== null;)
        (m.key !== null ? x.set(m.key, m) : x.set(m.index, m), (m = m.sibling));
      return x;
    }
    function l(x, m) {
      return ((x = rr(x, m)), (x.index = 0), (x.sibling = null), x);
    }
    function o(x, m, k) {
      return (
        (x.index = k),
        e
          ? ((k = x.alternate),
            k !== null
              ? ((k = k.index), k < m ? ((x.flags |= 2), m) : k)
              : ((x.flags |= 2), m))
          : ((x.flags |= 1048576), m)
      );
    }
    function i(x) {
      return (e && x.alternate === null && (x.flags |= 2), x);
    }
    function f(x, m, k, D) {
      return m === null || m.tag !== 6
        ? ((m = Ms(k, x.mode, D)), (m.return = x), m)
        : ((m = l(m, k)), (m.return = x), m);
    }
    function p(x, m, k, D) {
      var J = k.type;
      return J === Pe
        ? b(x, m, k.props.children, D, k.key)
        : m !== null &&
            (m.elementType === J ||
              (typeof J == "object" &&
                J !== null &&
                J.$$typeof === _ &&
                Ia(J) === m.type))
          ? ((D = l(m, k.props)), (D.ref = jl(x, m, k)), (D.return = x), D)
          : ((D = Ho(k.type, k.key, k.props, null, x.mode, D)),
            (D.ref = jl(x, m, k)),
            (D.return = x),
            D);
    }
    function S(x, m, k, D) {
      return m === null ||
        m.tag !== 4 ||
        m.stateNode.containerInfo !== k.containerInfo ||
        m.stateNode.implementation !== k.implementation
        ? ((m = js(k, x.mode, D)), (m.return = x), m)
        : ((m = l(m, k.children || [])), (m.return = x), m);
    }
    function b(x, m, k, D, J) {
      return m === null || m.tag !== 7
        ? ((m = xr(k, x.mode, D, J)), (m.return = x), m)
        : ((m = l(m, k)), (m.return = x), m);
    }
    function P(x, m, k) {
      if ((typeof m == "string" && m !== "") || typeof m == "number")
        return ((m = Ms("" + m, x.mode, k)), (m.return = x), m);
      if (typeof m == "object" && m !== null) {
        switch (m.$$typeof) {
          case ie:
            return (
              (k = Ho(m.type, m.key, m.props, null, x.mode, k)),
              (k.ref = jl(x, null, m)),
              (k.return = x),
              k
            );
          case Ue:
            return ((m = js(m, x.mode, k)), (m.return = x), m);
          case _:
            var D = m._init;
            return P(x, D(m._payload), k);
        }
        if (ht(m) || X(m))
          return ((m = xr(m, x.mode, k, null)), (m.return = x), m);
        vo(x, m);
      }
      return null;
    }
    function j(x, m, k, D) {
      var J = m !== null ? m.key : null;
      if ((typeof k == "string" && k !== "") || typeof k == "number")
        return J !== null ? null : f(x, m, "" + k, D);
      if (typeof k == "object" && k !== null) {
        switch (k.$$typeof) {
          case ie:
            return k.key === J ? p(x, m, k, D) : null;
          case Ue:
            return k.key === J ? S(x, m, k, D) : null;
          case _:
            return ((J = k._init), j(x, m, J(k._payload), D));
        }
        if (ht(k) || X(k)) return J !== null ? null : b(x, m, k, D, null);
        vo(x, k);
      }
      return null;
    }
    function U(x, m, k, D, J) {
      if ((typeof D == "string" && D !== "") || typeof D == "number")
        return ((x = x.get(k) || null), f(m, x, "" + D, J));
      if (typeof D == "object" && D !== null) {
        switch (D.$$typeof) {
          case ie:
            return (
              (x = x.get(D.key === null ? k : D.key) || null),
              p(m, x, D, J)
            );
          case Ue:
            return (
              (x = x.get(D.key === null ? k : D.key) || null),
              S(m, x, D, J)
            );
          case _:
            var ae = D._init;
            return U(x, m, k, ae(D._payload), J);
        }
        if (ht(D) || X(D)) return ((x = x.get(k) || null), b(m, x, D, J, null));
        vo(m, D);
      }
      return null;
    }
    function Q(x, m, k, D) {
      for (
        var J = null, ae = null, ue = m, he = (m = 0), xt = null;
        ue !== null && he < k.length;
        he++
      ) {
        ue.index > he ? ((xt = ue), (ue = null)) : (xt = ue.sibling);
        var He = j(x, ue, k[he], D);
        if (He === null) {
          ue === null && (ue = xt);
          break;
        }
        (e && ue && He.alternate === null && t(x, ue),
          (m = o(He, m, he)),
          ae === null ? (J = He) : (ae.sibling = He),
          (ae = He),
          (ue = xt));
      }
      if (he === k.length) return (n(x, ue), nt && dr(x, he), J);
      if (ue === null) {
        for (; he < k.length; he++)
          ((ue = P(x, k[he], D)),
            ue !== null &&
              ((m = o(ue, m, he)),
              ae === null ? (J = ue) : (ae.sibling = ue),
              (ae = ue)));
        return (nt && dr(x, he), J);
      }
      for (ue = r(x, ue); he < k.length; he++)
        ((xt = U(ue, x, he, k[he], D)),
          xt !== null &&
            (e &&
              xt.alternate !== null &&
              ue.delete(xt.key === null ? he : xt.key),
            (m = o(xt, m, he)),
            ae === null ? (J = xt) : (ae.sibling = xt),
            (ae = xt)));
      return (
        e &&
          ue.forEach(function (lr) {
            return t(x, lr);
          }),
        nt && dr(x, he),
        J
      );
    }
    function G(x, m, k, D) {
      var J = X(k);
      if (typeof J != "function") throw Error(d(150));
      if (((k = J.call(k)), k == null)) throw Error(d(151));
      for (
        var ae = (J = null), ue = m, he = (m = 0), xt = null, He = k.next();
        ue !== null && !He.done;
        he++, He = k.next()
      ) {
        ue.index > he ? ((xt = ue), (ue = null)) : (xt = ue.sibling);
        var lr = j(x, ue, He.value, D);
        if (lr === null) {
          ue === null && (ue = xt);
          break;
        }
        (e && ue && lr.alternate === null && t(x, ue),
          (m = o(lr, m, he)),
          ae === null ? (J = lr) : (ae.sibling = lr),
          (ae = lr),
          (ue = xt));
      }
      if (He.done) return (n(x, ue), nt && dr(x, he), J);
      if (ue === null) {
        for (; !He.done; he++, He = k.next())
          ((He = P(x, He.value, D)),
            He !== null &&
              ((m = o(He, m, he)),
              ae === null ? (J = He) : (ae.sibling = He),
              (ae = He)));
        return (nt && dr(x, he), J);
      }
      for (ue = r(x, ue); !He.done; he++, He = k.next())
        ((He = U(ue, x, he, He.value, D)),
          He !== null &&
            (e &&
              He.alternate !== null &&
              ue.delete(He.key === null ? he : He.key),
            (m = o(He, m, he)),
            ae === null ? (J = He) : (ae.sibling = He),
            (ae = He)));
      return (
        e &&
          ue.forEach(function (af) {
            return t(x, af);
          }),
        nt && dr(x, he),
        J
      );
    }
    function ut(x, m, k, D) {
      if (
        (typeof k == "object" &&
          k !== null &&
          k.type === Pe &&
          k.key === null &&
          (k = k.props.children),
        typeof k == "object" && k !== null)
      ) {
        switch (k.$$typeof) {
          case ie:
            e: {
              for (var J = k.key, ae = m; ae !== null;) {
                if (ae.key === J) {
                  if (((J = k.type), J === Pe)) {
                    if (ae.tag === 7) {
                      (n(x, ae.sibling),
                        (m = l(ae, k.props.children)),
                        (m.return = x),
                        (x = m));
                      break e;
                    }
                  } else if (
                    ae.elementType === J ||
                    (typeof J == "object" &&
                      J !== null &&
                      J.$$typeof === _ &&
                      Ia(J) === ae.type)
                  ) {
                    (n(x, ae.sibling),
                      (m = l(ae, k.props)),
                      (m.ref = jl(x, ae, k)),
                      (m.return = x),
                      (x = m));
                    break e;
                  }
                  n(x, ae);
                  break;
                } else t(x, ae);
                ae = ae.sibling;
              }
              k.type === Pe
                ? ((m = xr(k.props.children, x.mode, D, k.key)),
                  (m.return = x),
                  (x = m))
                : ((D = Ho(k.type, k.key, k.props, null, x.mode, D)),
                  (D.ref = jl(x, m, k)),
                  (D.return = x),
                  (x = D));
            }
            return i(x);
          case Ue:
            e: {
              for (ae = k.key; m !== null;) {
                if (m.key === ae)
                  if (
                    m.tag === 4 &&
                    m.stateNode.containerInfo === k.containerInfo &&
                    m.stateNode.implementation === k.implementation
                  ) {
                    (n(x, m.sibling),
                      (m = l(m, k.children || [])),
                      (m.return = x),
                      (x = m));
                    break e;
                  } else {
                    n(x, m);
                    break;
                  }
                else t(x, m);
                m = m.sibling;
              }
              ((m = js(k, x.mode, D)), (m.return = x), (x = m));
            }
            return i(x);
          case _:
            return ((ae = k._init), ut(x, m, ae(k._payload), D));
        }
        if (ht(k)) return Q(x, m, k, D);
        if (X(k)) return G(x, m, k, D);
        vo(x, k);
      }
      return (typeof k == "string" && k !== "") || typeof k == "number"
        ? ((k = "" + k),
          m !== null && m.tag === 6
            ? (n(x, m.sibling), (m = l(m, k)), (m.return = x), (x = m))
            : (n(x, m), (m = Ms(k, x.mode, D)), (m.return = x), (x = m)),
          i(x))
        : n(x, m);
    }
    return ut;
  }
  var Hr = La(!0),
    Da = La(!1),
    yo = Yn(null),
    xo = null,
    Wr = null,
    Li = null;
  function Di() {
    Li = Wr = xo = null;
  }
  function Fi(e) {
    var t = yo.current;
    (tt(yo), (e._currentValue = t));
  }
  function Ai(e, t, n) {
    for (; e !== null;) {
      var r = e.alternate;
      if (
        ((e.childLanes & t) !== t
          ? ((e.childLanes |= t), r !== null && (r.childLanes |= t))
          : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t),
        e === n)
      )
        break;
      e = e.return;
    }
  }
  function Ur(e, t) {
    ((xo = e),
      (Li = Wr = null),
      (e = e.dependencies),
      e !== null &&
        e.firstContext !== null &&
        ((e.lanes & t) !== 0 && ($t = !0), (e.firstContext = null)));
  }
  function sn(e) {
    var t = e._currentValue;
    if (Li !== e)
      if (((e = { context: e, memoizedValue: t, next: null }), Wr === null)) {
        if (xo === null) throw Error(d(308));
        ((Wr = e), (xo.dependencies = { lanes: 0, firstContext: e }));
      } else Wr = Wr.next = e;
    return t;
  }
  var fr = null;
  function Oi(e) {
    fr === null ? (fr = [e]) : fr.push(e);
  }
  function Fa(e, t, n, r) {
    var l = t.interleaved;
    return (
      l === null ? ((n.next = n), Oi(t)) : ((n.next = l.next), (l.next = n)),
      (t.interleaved = n),
      Ln(e, r)
    );
  }
  function Ln(e, t) {
    e.lanes |= t;
    var n = e.alternate;
    for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null;)
      ((e.childLanes |= t),
        (n = e.alternate),
        n !== null && (n.childLanes |= t),
        (n = e),
        (e = e.return));
    return n.tag === 3 ? n.stateNode : null;
  }
  var Gn = !1;
  function $i(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, interleaved: null, lanes: 0 },
      effects: null,
    };
  }
  function Aa(e, t) {
    ((e = e.updateQueue),
      t.updateQueue === e &&
        (t.updateQueue = {
          baseState: e.baseState,
          firstBaseUpdate: e.firstBaseUpdate,
          lastBaseUpdate: e.lastBaseUpdate,
          shared: e.shared,
          effects: e.effects,
        }));
  }
  function Dn(e, t) {
    return {
      eventTime: e,
      lane: t,
      tag: 0,
      payload: null,
      callback: null,
      next: null,
    };
  }
  function Zn(e, t, n) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (((r = r.shared), (Oe & 2) !== 0)) {
      var l = r.pending;
      return (
        l === null ? (t.next = t) : ((t.next = l.next), (l.next = t)),
        (r.pending = t),
        Ln(e, n)
      );
    }
    return (
      (l = r.interleaved),
      l === null ? ((t.next = t), Oi(r)) : ((t.next = l.next), (l.next = t)),
      (r.interleaved = t),
      Ln(e, n)
    );
  }
  function wo(e, t, n) {
    if (
      ((t = t.updateQueue), t !== null && ((t = t.shared), (n & 4194240) !== 0))
    ) {
      var r = t.lanes;
      ((r &= e.pendingLanes), (n |= r), (t.lanes = n), Ft(e, n));
    }
  }
  function Oa(e, t) {
    var n = e.updateQueue,
      r = e.alternate;
    if (r !== null && ((r = r.updateQueue), n === r)) {
      var l = null,
        o = null;
      if (((n = n.firstBaseUpdate), n !== null)) {
        do {
          var i = {
            eventTime: n.eventTime,
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: n.callback,
            next: null,
          };
          (o === null ? (l = o = i) : (o = o.next = i), (n = n.next));
        } while (n !== null);
        o === null ? (l = o = t) : (o = o.next = t);
      } else l = o = t;
      ((n = {
        baseState: r.baseState,
        firstBaseUpdate: l,
        lastBaseUpdate: o,
        shared: r.shared,
        effects: r.effects,
      }),
        (e.updateQueue = n));
      return;
    }
    ((e = n.lastBaseUpdate),
      e === null ? (n.firstBaseUpdate = t) : (e.next = t),
      (n.lastBaseUpdate = t));
  }
  function ko(e, t, n, r) {
    var l = e.updateQueue;
    Gn = !1;
    var o = l.firstBaseUpdate,
      i = l.lastBaseUpdate,
      f = l.shared.pending;
    if (f !== null) {
      l.shared.pending = null;
      var p = f,
        S = p.next;
      ((p.next = null), i === null ? (o = S) : (i.next = S), (i = p));
      var b = e.alternate;
      b !== null &&
        ((b = b.updateQueue),
        (f = b.lastBaseUpdate),
        f !== i &&
          (f === null ? (b.firstBaseUpdate = S) : (f.next = S),
          (b.lastBaseUpdate = p)));
    }
    if (o !== null) {
      var P = l.baseState;
      ((i = 0), (b = S = p = null), (f = o));
      do {
        var j = f.lane,
          U = f.eventTime;
        if ((r & j) === j) {
          b !== null &&
            (b = b.next =
              {
                eventTime: U,
                lane: 0,
                tag: f.tag,
                payload: f.payload,
                callback: f.callback,
                next: null,
              });
          e: {
            var Q = e,
              G = f;
            switch (((j = t), (U = n), G.tag)) {
              case 1:
                if (((Q = G.payload), typeof Q == "function")) {
                  P = Q.call(U, P, j);
                  break e;
                }
                P = Q;
                break e;
              case 3:
                Q.flags = (Q.flags & -65537) | 128;
              case 0:
                if (
                  ((Q = G.payload),
                  (j = typeof Q == "function" ? Q.call(U, P, j) : Q),
                  j == null)
                )
                  break e;
                P = L({}, P, j);
                break e;
              case 2:
                Gn = !0;
            }
          }
          f.callback !== null &&
            f.lane !== 0 &&
            ((e.flags |= 64),
            (j = l.effects),
            j === null ? (l.effects = [f]) : j.push(f));
        } else
          ((U = {
            eventTime: U,
            lane: j,
            tag: f.tag,
            payload: f.payload,
            callback: f.callback,
            next: null,
          }),
            b === null ? ((S = b = U), (p = P)) : (b = b.next = U),
            (i |= j));
        if (((f = f.next), f === null)) {
          if (((f = l.shared.pending), f === null)) break;
          ((j = f),
            (f = j.next),
            (j.next = null),
            (l.lastBaseUpdate = j),
            (l.shared.pending = null));
        }
      } while (!0);
      if (
        (b === null && (p = P),
        (l.baseState = p),
        (l.firstBaseUpdate = S),
        (l.lastBaseUpdate = b),
        (t = l.shared.interleaved),
        t !== null)
      ) {
        l = t;
        do ((i |= l.lane), (l = l.next));
        while (l !== t);
      } else o === null && (l.shared.lanes = 0);
      ((hr |= i), (e.lanes = i), (e.memoizedState = P));
    }
  }
  function $a(e, t, n) {
    if (((e = t.effects), (t.effects = null), e !== null))
      for (t = 0; t < e.length; t++) {
        var r = e[t],
          l = r.callback;
        if (l !== null) {
          if (((r.callback = null), (r = n), typeof l != "function"))
            throw Error(d(191, l));
          l.call(r);
        }
      }
  }
  var El = {},
    En = Yn(El),
    bl = Yn(El),
    Tl = Yn(El);
  function pr(e) {
    if (e === El) throw Error(d(174));
    return e;
  }
  function Hi(e, t) {
    switch ((Ze(Tl, t), Ze(bl, e), Ze(En, El), (e = t.nodeType), e)) {
      case 9:
      case 11:
        t = (t = t.documentElement) ? t.namespaceURI : On(null, "");
        break;
      default:
        ((e = e === 8 ? t.parentNode : t),
          (t = e.namespaceURI || null),
          (e = e.tagName),
          (t = On(t, e)));
    }
    (tt(En), Ze(En, t));
  }
  function Vr() {
    (tt(En), tt(bl), tt(Tl));
  }
  function Ha(e) {
    pr(Tl.current);
    var t = pr(En.current),
      n = On(t, e.type);
    t !== n && (Ze(bl, e), Ze(En, n));
  }
  function Wi(e) {
    bl.current === e && (tt(En), tt(bl));
  }
  var ot = Yn(0);
  function So(e) {
    for (var t = e; t !== null;) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (
          n !== null &&
          ((n = n.dehydrated), n === null || n.data === "$?" || n.data === "$!")
        )
          return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== void 0) {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        ((t.child.return = t), (t = t.child));
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null;) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      ((t.sibling.return = t.return), (t = t.sibling));
    }
    return null;
  }
  var Ui = [];
  function Vi() {
    for (var e = 0; e < Ui.length; e++)
      Ui[e]._workInProgressVersionPrimary = null;
    Ui.length = 0;
  }
  var No = Z.ReactCurrentDispatcher,
    Bi = Z.ReactCurrentBatchConfig,
    mr = 0,
    it = null,
    pt = null,
    vt = null,
    Co = !1,
    Pl = !1,
    zl = 0,
    Td = 0;
  function Pt() {
    throw Error(d(321));
  }
  function Xi(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!hn(e[n], t[n])) return !1;
    return !0;
  }
  function Yi(e, t, n, r, l, o) {
    if (
      ((mr = o),
      (it = t),
      (t.memoizedState = null),
      (t.updateQueue = null),
      (t.lanes = 0),
      (No.current = e === null || e.memoizedState === null ? _d : Id),
      (e = n(r, l)),
      Pl)
    ) {
      o = 0;
      do {
        if (((Pl = !1), (zl = 0), 25 <= o)) throw Error(d(301));
        ((o += 1),
          (vt = pt = null),
          (t.updateQueue = null),
          (No.current = Ld),
          (e = n(r, l)));
      } while (Pl);
    }
    if (
      ((No.current = Eo),
      (t = pt !== null && pt.next !== null),
      (mr = 0),
      (vt = pt = it = null),
      (Co = !1),
      t)
    )
      throw Error(d(300));
    return e;
  }
  function Qi() {
    var e = zl !== 0;
    return ((zl = 0), e);
  }
  function bn() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null,
    };
    return (vt === null ? (it.memoizedState = vt = e) : (vt = vt.next = e), vt);
  }
  function an() {
    if (pt === null) {
      var e = it.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = pt.next;
    var t = vt === null ? it.memoizedState : vt.next;
    if (t !== null) ((vt = t), (pt = e));
    else {
      if (e === null) throw Error(d(310));
      ((pt = e),
        (e = {
          memoizedState: pt.memoizedState,
          baseState: pt.baseState,
          baseQueue: pt.baseQueue,
          queue: pt.queue,
          next: null,
        }),
        vt === null ? (it.memoizedState = vt = e) : (vt = vt.next = e));
    }
    return vt;
  }
  function Rl(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Ki(e) {
    var t = an(),
      n = t.queue;
    if (n === null) throw Error(d(311));
    n.lastRenderedReducer = e;
    var r = pt,
      l = r.baseQueue,
      o = n.pending;
    if (o !== null) {
      if (l !== null) {
        var i = l.next;
        ((l.next = o.next), (o.next = i));
      }
      ((r.baseQueue = l = o), (n.pending = null));
    }
    if (l !== null) {
      ((o = l.next), (r = r.baseState));
      var f = (i = null),
        p = null,
        S = o;
      do {
        var b = S.lane;
        if ((mr & b) === b)
          (p !== null &&
            (p = p.next =
              {
                lane: 0,
                action: S.action,
                hasEagerState: S.hasEagerState,
                eagerState: S.eagerState,
                next: null,
              }),
            (r = S.hasEagerState ? S.eagerState : e(r, S.action)));
        else {
          var P = {
            lane: b,
            action: S.action,
            hasEagerState: S.hasEagerState,
            eagerState: S.eagerState,
            next: null,
          };
          (p === null ? ((f = p = P), (i = r)) : (p = p.next = P),
            (it.lanes |= b),
            (hr |= b));
        }
        S = S.next;
      } while (S !== null && S !== o);
      (p === null ? (i = r) : (p.next = f),
        hn(r, t.memoizedState) || ($t = !0),
        (t.memoizedState = r),
        (t.baseState = i),
        (t.baseQueue = p),
        (n.lastRenderedState = r));
    }
    if (((e = n.interleaved), e !== null)) {
      l = e;
      do ((o = l.lane), (it.lanes |= o), (hr |= o), (l = l.next));
      while (l !== e);
    } else l === null && (n.lanes = 0);
    return [t.memoizedState, n.dispatch];
  }
  function Gi(e) {
    var t = an(),
      n = t.queue;
    if (n === null) throw Error(d(311));
    n.lastRenderedReducer = e;
    var r = n.dispatch,
      l = n.pending,
      o = t.memoizedState;
    if (l !== null) {
      n.pending = null;
      var i = (l = l.next);
      do ((o = e(o, i.action)), (i = i.next));
      while (i !== l);
      (hn(o, t.memoizedState) || ($t = !0),
        (t.memoizedState = o),
        t.baseQueue === null && (t.baseState = o),
        (n.lastRenderedState = o));
    }
    return [o, r];
  }
  function Wa() {}
  function Ua(e, t) {
    var n = it,
      r = an(),
      l = t(),
      o = !hn(r.memoizedState, l);
    if (
      (o && ((r.memoizedState = l), ($t = !0)),
      (r = r.queue),
      Zi(Xa.bind(null, n, r, e), [e]),
      r.getSnapshot !== t || o || (vt !== null && vt.memoizedState.tag & 1))
    ) {
      if (
        ((n.flags |= 2048),
        _l(9, Ba.bind(null, n, r, l, t), void 0, null),
        yt === null)
      )
        throw Error(d(349));
      (mr & 30) !== 0 || Va(n, t, l);
    }
    return l;
  }
  function Va(e, t, n) {
    ((e.flags |= 16384),
      (e = { getSnapshot: t, value: n }),
      (t = it.updateQueue),
      t === null
        ? ((t = { lastEffect: null, stores: null }),
          (it.updateQueue = t),
          (t.stores = [e]))
        : ((n = t.stores), n === null ? (t.stores = [e]) : n.push(e)));
  }
  function Ba(e, t, n, r) {
    ((t.value = n), (t.getSnapshot = r), Ya(t) && Qa(e));
  }
  function Xa(e, t, n) {
    return n(function () {
      Ya(t) && Qa(e);
    });
  }
  function Ya(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !hn(e, n);
    } catch {
      return !0;
    }
  }
  function Qa(e) {
    var t = Ln(e, 1);
    t !== null && wn(t, e, 1, -1);
  }
  function Ka(e) {
    var t = bn();
    return (
      typeof e == "function" && (e = e()),
      (t.memoizedState = t.baseState = e),
      (e = {
        pending: null,
        interleaved: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Rl,
        lastRenderedState: e,
      }),
      (t.queue = e),
      (e = e.dispatch = Rd.bind(null, it, e)),
      [t.memoizedState, e]
    );
  }
  function _l(e, t, n, r) {
    return (
      (e = { tag: e, create: t, destroy: n, deps: r, next: null }),
      (t = it.updateQueue),
      t === null
        ? ((t = { lastEffect: null, stores: null }),
          (it.updateQueue = t),
          (t.lastEffect = e.next = e))
        : ((n = t.lastEffect),
          n === null
            ? (t.lastEffect = e.next = e)
            : ((r = n.next), (n.next = e), (e.next = r), (t.lastEffect = e))),
      e
    );
  }
  function Ga() {
    return an().memoizedState;
  }
  function Mo(e, t, n, r) {
    var l = bn();
    ((it.flags |= e),
      (l.memoizedState = _l(1 | t, n, void 0, r === void 0 ? null : r)));
  }
  function jo(e, t, n, r) {
    var l = an();
    r = r === void 0 ? null : r;
    var o = void 0;
    if (pt !== null) {
      var i = pt.memoizedState;
      if (((o = i.destroy), r !== null && Xi(r, i.deps))) {
        l.memoizedState = _l(t, n, o, r);
        return;
      }
    }
    ((it.flags |= e), (l.memoizedState = _l(1 | t, n, o, r)));
  }
  function Za(e, t) {
    return Mo(8390656, 8, e, t);
  }
  function Zi(e, t) {
    return jo(2048, 8, e, t);
  }
  function qa(e, t) {
    return jo(4, 2, e, t);
  }
  function Ja(e, t) {
    return jo(4, 4, e, t);
  }
  function eu(e, t) {
    if (typeof t == "function")
      return (
        (e = e()),
        t(e),
        function () {
          t(null);
        }
      );
    if (t != null)
      return (
        (e = e()),
        (t.current = e),
        function () {
          t.current = null;
        }
      );
  }
  function tu(e, t, n) {
    return (
      (n = n != null ? n.concat([e]) : null),
      jo(4, 4, eu.bind(null, t, e), n)
    );
  }
  function qi() {}
  function nu(e, t) {
    var n = an();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Xi(t, r[1])
      ? r[0]
      : ((n.memoizedState = [e, t]), e);
  }
  function ru(e, t) {
    var n = an();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Xi(t, r[1])
      ? r[0]
      : ((e = e()), (n.memoizedState = [e, t]), e);
  }
  function lu(e, t, n) {
    return (mr & 21) === 0
      ? (e.baseState && ((e.baseState = !1), ($t = !0)), (e.memoizedState = n))
      : (hn(n, t) ||
          ((n = Je()), (it.lanes |= n), (hr |= n), (e.baseState = !0)),
        t);
  }
  function Pd(e, t) {
    var n = oe;
    ((oe = n !== 0 && 4 > n ? n : 4), e(!0));
    var r = Bi.transition;
    Bi.transition = {};
    try {
      (e(!1), t());
    } finally {
      ((oe = n), (Bi.transition = r));
    }
  }
  function ou() {
    return an().memoizedState;
  }
  function zd(e, t, n) {
    var r = tr(e);
    if (
      ((n = {
        lane: r,
        action: n,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      iu(e))
    )
      su(t, n);
    else if (((n = Fa(e, t, n, r)), n !== null)) {
      var l = Dt();
      (wn(n, e, r, l), au(n, t, r));
    }
  }
  function Rd(e, t, n) {
    var r = tr(e),
      l = {
        lane: r,
        action: n,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      };
    if (iu(e)) su(t, l);
    else {
      var o = e.alternate;
      if (
        e.lanes === 0 &&
        (o === null || o.lanes === 0) &&
        ((o = t.lastRenderedReducer), o !== null)
      )
        try {
          var i = t.lastRenderedState,
            f = o(i, n);
          if (((l.hasEagerState = !0), (l.eagerState = f), hn(f, i))) {
            var p = t.interleaved;
            (p === null
              ? ((l.next = l), Oi(t))
              : ((l.next = p.next), (p.next = l)),
              (t.interleaved = l));
            return;
          }
        } catch {
        } finally {
        }
      ((n = Fa(e, t, l, r)),
        n !== null && ((l = Dt()), wn(n, e, r, l), au(n, t, r)));
    }
  }
  function iu(e) {
    var t = e.alternate;
    return e === it || (t !== null && t === it);
  }
  function su(e, t) {
    Pl = Co = !0;
    var n = e.pending;
    (n === null ? (t.next = t) : ((t.next = n.next), (n.next = t)),
      (e.pending = t));
  }
  function au(e, t, n) {
    if ((n & 4194240) !== 0) {
      var r = t.lanes;
      ((r &= e.pendingLanes), (n |= r), (t.lanes = n), Ft(e, n));
    }
  }
  var Eo = {
      readContext: sn,
      useCallback: Pt,
      useContext: Pt,
      useEffect: Pt,
      useImperativeHandle: Pt,
      useInsertionEffect: Pt,
      useLayoutEffect: Pt,
      useMemo: Pt,
      useReducer: Pt,
      useRef: Pt,
      useState: Pt,
      useDebugValue: Pt,
      useDeferredValue: Pt,
      useTransition: Pt,
      useMutableSource: Pt,
      useSyncExternalStore: Pt,
      useId: Pt,
      unstable_isNewReconciler: !1,
    },
    _d = {
      readContext: sn,
      useCallback: function (e, t) {
        return ((bn().memoizedState = [e, t === void 0 ? null : t]), e);
      },
      useContext: sn,
      useEffect: Za,
      useImperativeHandle: function (e, t, n) {
        return (
          (n = n != null ? n.concat([e]) : null),
          Mo(4194308, 4, eu.bind(null, t, e), n)
        );
      },
      useLayoutEffect: function (e, t) {
        return Mo(4194308, 4, e, t);
      },
      useInsertionEffect: function (e, t) {
        return Mo(4, 2, e, t);
      },
      useMemo: function (e, t) {
        var n = bn();
        return (
          (t = t === void 0 ? null : t),
          (e = e()),
          (n.memoizedState = [e, t]),
          e
        );
      },
      useReducer: function (e, t, n) {
        var r = bn();
        return (
          (t = n !== void 0 ? n(t) : t),
          (r.memoizedState = r.baseState = t),
          (e = {
            pending: null,
            interleaved: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: e,
            lastRenderedState: t,
          }),
          (r.queue = e),
          (e = e.dispatch = zd.bind(null, it, e)),
          [r.memoizedState, e]
        );
      },
      useRef: function (e) {
        var t = bn();
        return ((e = { current: e }), (t.memoizedState = e));
      },
      useState: Ka,
      useDebugValue: qi,
      useDeferredValue: function (e) {
        return (bn().memoizedState = e);
      },
      useTransition: function () {
        var e = Ka(!1),
          t = e[0];
        return ((e = Pd.bind(null, e[1])), (bn().memoizedState = e), [t, e]);
      },
      useMutableSource: function () {},
      useSyncExternalStore: function (e, t, n) {
        var r = it,
          l = bn();
        if (nt) {
          if (n === void 0) throw Error(d(407));
          n = n();
        } else {
          if (((n = t()), yt === null)) throw Error(d(349));
          (mr & 30) !== 0 || Va(r, t, n);
        }
        l.memoizedState = n;
        var o = { value: n, getSnapshot: t };
        return (
          (l.queue = o),
          Za(Xa.bind(null, r, o, e), [e]),
          (r.flags |= 2048),
          _l(9, Ba.bind(null, r, o, n, t), void 0, null),
          n
        );
      },
      useId: function () {
        var e = bn(),
          t = yt.identifierPrefix;
        if (nt) {
          var n = In,
            r = _n;
          ((n = (r & ~(1 << (32 - Be(r) - 1))).toString(32) + n),
            (t = ":" + t + "R" + n),
            (n = zl++),
            0 < n && (t += "H" + n.toString(32)),
            (t += ":"));
        } else ((n = Td++), (t = ":" + t + "r" + n.toString(32) + ":"));
        return (e.memoizedState = t);
      },
      unstable_isNewReconciler: !1,
    },
    Id = {
      readContext: sn,
      useCallback: nu,
      useContext: sn,
      useEffect: Zi,
      useImperativeHandle: tu,
      useInsertionEffect: qa,
      useLayoutEffect: Ja,
      useMemo: ru,
      useReducer: Ki,
      useRef: Ga,
      useState: function () {
        return Ki(Rl);
      },
      useDebugValue: qi,
      useDeferredValue: function (e) {
        var t = an();
        return lu(t, pt.memoizedState, e);
      },
      useTransition: function () {
        var e = Ki(Rl)[0],
          t = an().memoizedState;
        return [e, t];
      },
      useMutableSource: Wa,
      useSyncExternalStore: Ua,
      useId: ou,
      unstable_isNewReconciler: !1,
    },
    Ld = {
      readContext: sn,
      useCallback: nu,
      useContext: sn,
      useEffect: Zi,
      useImperativeHandle: tu,
      useInsertionEffect: qa,
      useLayoutEffect: Ja,
      useMemo: ru,
      useReducer: Gi,
      useRef: Ga,
      useState: function () {
        return Gi(Rl);
      },
      useDebugValue: qi,
      useDeferredValue: function (e) {
        var t = an();
        return pt === null ? (t.memoizedState = e) : lu(t, pt.memoizedState, e);
      },
      useTransition: function () {
        var e = Gi(Rl)[0],
          t = an().memoizedState;
        return [e, t];
      },
      useMutableSource: Wa,
      useSyncExternalStore: Ua,
      useId: ou,
      unstable_isNewReconciler: !1,
    };
  function vn(e, t) {
    if (e && e.defaultProps) {
      ((t = L({}, t)), (e = e.defaultProps));
      for (var n in e) t[n] === void 0 && (t[n] = e[n]);
      return t;
    }
    return t;
  }
  function Ji(e, t, n, r) {
    ((t = e.memoizedState),
      (n = n(r, t)),
      (n = n == null ? t : L({}, t, n)),
      (e.memoizedState = n),
      e.lanes === 0 && (e.updateQueue.baseState = n));
  }
  var bo = {
    isMounted: function (e) {
      return (e = e._reactInternals) ? pn(e) === e : !1;
    },
    enqueueSetState: function (e, t, n) {
      e = e._reactInternals;
      var r = Dt(),
        l = tr(e),
        o = Dn(r, l);
      ((o.payload = t),
        n != null && (o.callback = n),
        (t = Zn(e, o, l)),
        t !== null && (wn(t, e, l, r), wo(t, e, l)));
    },
    enqueueReplaceState: function (e, t, n) {
      e = e._reactInternals;
      var r = Dt(),
        l = tr(e),
        o = Dn(r, l);
      ((o.tag = 1),
        (o.payload = t),
        n != null && (o.callback = n),
        (t = Zn(e, o, l)),
        t !== null && (wn(t, e, l, r), wo(t, e, l)));
    },
    enqueueForceUpdate: function (e, t) {
      e = e._reactInternals;
      var n = Dt(),
        r = tr(e),
        l = Dn(n, r);
      ((l.tag = 2),
        t != null && (l.callback = t),
        (t = Zn(e, l, r)),
        t !== null && (wn(t, e, r, n), wo(t, e, r)));
    },
  };
  function uu(e, t, n, r, l, o, i) {
    return (
      (e = e.stateNode),
      typeof e.shouldComponentUpdate == "function"
        ? e.shouldComponentUpdate(r, o, i)
        : t.prototype && t.prototype.isPureReactComponent
          ? !xl(n, r) || !xl(l, o)
          : !0
    );
  }
  function cu(e, t, n) {
    var r = !1,
      l = Qn,
      o = t.contextType;
    return (
      typeof o == "object" && o !== null
        ? (o = sn(o))
        : ((l = Ot(t) ? ur : Tt.current),
          (r = t.contextTypes),
          (o = (r = r != null) ? Fr(e, l) : Qn)),
      (t = new t(n, o)),
      (e.memoizedState =
        t.state !== null && t.state !== void 0 ? t.state : null),
      (t.updater = bo),
      (e.stateNode = t),
      (t._reactInternals = e),
      r &&
        ((e = e.stateNode),
        (e.__reactInternalMemoizedUnmaskedChildContext = l),
        (e.__reactInternalMemoizedMaskedChildContext = o)),
      t
    );
  }
  function du(e, t, n, r) {
    ((e = t.state),
      typeof t.componentWillReceiveProps == "function" &&
        t.componentWillReceiveProps(n, r),
      typeof t.UNSAFE_componentWillReceiveProps == "function" &&
        t.UNSAFE_componentWillReceiveProps(n, r),
      t.state !== e && bo.enqueueReplaceState(t, t.state, null));
  }
  function es(e, t, n, r) {
    var l = e.stateNode;
    ((l.props = n), (l.state = e.memoizedState), (l.refs = {}), $i(e));
    var o = t.contextType;
    (typeof o == "object" && o !== null
      ? (l.context = sn(o))
      : ((o = Ot(t) ? ur : Tt.current), (l.context = Fr(e, o))),
      (l.state = e.memoizedState),
      (o = t.getDerivedStateFromProps),
      typeof o == "function" && (Ji(e, t, o, n), (l.state = e.memoizedState)),
      typeof t.getDerivedStateFromProps == "function" ||
        typeof l.getSnapshotBeforeUpdate == "function" ||
        (typeof l.UNSAFE_componentWillMount != "function" &&
          typeof l.componentWillMount != "function") ||
        ((t = l.state),
        typeof l.componentWillMount == "function" && l.componentWillMount(),
        typeof l.UNSAFE_componentWillMount == "function" &&
          l.UNSAFE_componentWillMount(),
        t !== l.state && bo.enqueueReplaceState(l, l.state, null),
        ko(e, n, l, r),
        (l.state = e.memoizedState)),
      typeof l.componentDidMount == "function" && (e.flags |= 4194308));
  }
  function Br(e, t) {
    try {
      var n = "",
        r = t;
      do ((n += fe(r)), (r = r.return));
      while (r);
      var l = n;
    } catch (o) {
      l =
        `
Error generating stack: ` +
        o.message +
        `
` +
        o.stack;
    }
    return { value: e, source: t, stack: l, digest: null };
  }
  function ts(e, t, n) {
    return { value: e, source: null, stack: n ?? null, digest: t ?? null };
  }
  function ns(e, t) {
    try {
      console.error(t.value);
    } catch (n) {
      setTimeout(function () {
        throw n;
      });
    }
  }
  var Dd = typeof WeakMap == "function" ? WeakMap : Map;
  function fu(e, t, n) {
    ((n = Dn(-1, n)), (n.tag = 3), (n.payload = { element: null }));
    var r = t.value;
    return (
      (n.callback = function () {
        (Lo || ((Lo = !0), (vs = r)), ns(e, t));
      }),
      n
    );
  }
  function pu(e, t, n) {
    ((n = Dn(-1, n)), (n.tag = 3));
    var r = e.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var l = t.value;
      ((n.payload = function () {
        return r(l);
      }),
        (n.callback = function () {
          ns(e, t);
        }));
    }
    var o = e.stateNode;
    return (
      o !== null &&
        typeof o.componentDidCatch == "function" &&
        (n.callback = function () {
          (ns(e, t),
            typeof r != "function" &&
              (Jn === null ? (Jn = new Set([this])) : Jn.add(this)));
          var i = t.stack;
          this.componentDidCatch(t.value, {
            componentStack: i !== null ? i : "",
          });
        }),
      n
    );
  }
  function mu(e, t, n) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new Dd();
      var l = new Set();
      r.set(t, l);
    } else ((l = r.get(t)), l === void 0 && ((l = new Set()), r.set(t, l)));
    l.has(n) || (l.add(n), (e = Gd.bind(null, e, t, n)), t.then(e, e));
  }
  function hu(e) {
    do {
      var t;
      if (
        ((t = e.tag === 13) &&
          ((t = e.memoizedState),
          (t = t !== null ? t.dehydrated !== null : !0)),
        t)
      )
        return e;
      e = e.return;
    } while (e !== null);
    return null;
  }
  function gu(e, t, n, r, l) {
    return (e.mode & 1) === 0
      ? (e === t
          ? (e.flags |= 65536)
          : ((e.flags |= 128),
            (n.flags |= 131072),
            (n.flags &= -52805),
            n.tag === 1 &&
              (n.alternate === null
                ? (n.tag = 17)
                : ((t = Dn(-1, 1)), (t.tag = 2), Zn(n, t, 1))),
            (n.lanes |= 1)),
        e)
      : ((e.flags |= 65536), (e.lanes = l), e);
  }
  var Fd = Z.ReactCurrentOwner,
    $t = !1;
  function Lt(e, t, n, r) {
    t.child = e === null ? Da(t, null, n, r) : Hr(t, e.child, n, r);
  }
  function vu(e, t, n, r, l) {
    n = n.render;
    var o = t.ref;
    return (
      Ur(t, l),
      (r = Yi(e, t, n, r, o, l)),
      (n = Qi()),
      e !== null && !$t
        ? ((t.updateQueue = e.updateQueue),
          (t.flags &= -2053),
          (e.lanes &= ~l),
          Fn(e, t, l))
        : (nt && n && Pi(t), (t.flags |= 1), Lt(e, t, r, l), t.child)
    );
  }
  function yu(e, t, n, r, l) {
    if (e === null) {
      var o = n.type;
      return typeof o == "function" &&
        !Cs(o) &&
        o.defaultProps === void 0 &&
        n.compare === null &&
        n.defaultProps === void 0
        ? ((t.tag = 15), (t.type = o), xu(e, t, o, r, l))
        : ((e = Ho(n.type, null, r, t, t.mode, l)),
          (e.ref = t.ref),
          (e.return = t),
          (t.child = e));
    }
    if (((o = e.child), (e.lanes & l) === 0)) {
      var i = o.memoizedProps;
      if (
        ((n = n.compare), (n = n !== null ? n : xl), n(i, r) && e.ref === t.ref)
      )
        return Fn(e, t, l);
    }
    return (
      (t.flags |= 1),
      (e = rr(o, r)),
      (e.ref = t.ref),
      (e.return = t),
      (t.child = e)
    );
  }
  function xu(e, t, n, r, l) {
    if (e !== null) {
      var o = e.memoizedProps;
      if (xl(o, r) && e.ref === t.ref)
        if ((($t = !1), (t.pendingProps = r = o), (e.lanes & l) !== 0))
          (e.flags & 131072) !== 0 && ($t = !0);
        else return ((t.lanes = e.lanes), Fn(e, t, l));
    }
    return rs(e, t, n, r, l);
  }
  function wu(e, t, n) {
    var r = t.pendingProps,
      l = r.children,
      o = e !== null ? e.memoizedState : null;
    if (r.mode === "hidden")
      if ((t.mode & 1) === 0)
        ((t.memoizedState = {
          baseLanes: 0,
          cachePool: null,
          transitions: null,
        }),
          Ze(Yr, Zt),
          (Zt |= n));
      else {
        if ((n & 1073741824) === 0)
          return (
            (e = o !== null ? o.baseLanes | n : n),
            (t.lanes = t.childLanes = 1073741824),
            (t.memoizedState = {
              baseLanes: e,
              cachePool: null,
              transitions: null,
            }),
            (t.updateQueue = null),
            Ze(Yr, Zt),
            (Zt |= e),
            null
          );
        ((t.memoizedState = {
          baseLanes: 0,
          cachePool: null,
          transitions: null,
        }),
          (r = o !== null ? o.baseLanes : n),
          Ze(Yr, Zt),
          (Zt |= r));
      }
    else
      (o !== null ? ((r = o.baseLanes | n), (t.memoizedState = null)) : (r = n),
        Ze(Yr, Zt),
        (Zt |= r));
    return (Lt(e, t, l, n), t.child);
  }
  function ku(e, t) {
    var n = t.ref;
    ((e === null && n !== null) || (e !== null && e.ref !== n)) &&
      ((t.flags |= 512), (t.flags |= 2097152));
  }
  function rs(e, t, n, r, l) {
    var o = Ot(n) ? ur : Tt.current;
    return (
      (o = Fr(t, o)),
      Ur(t, l),
      (n = Yi(e, t, n, r, o, l)),
      (r = Qi()),
      e !== null && !$t
        ? ((t.updateQueue = e.updateQueue),
          (t.flags &= -2053),
          (e.lanes &= ~l),
          Fn(e, t, l))
        : (nt && r && Pi(t), (t.flags |= 1), Lt(e, t, n, l), t.child)
    );
  }
  function Su(e, t, n, r, l) {
    if (Ot(n)) {
      var o = !0;
      fo(t);
    } else o = !1;
    if ((Ur(t, l), t.stateNode === null))
      (Po(e, t), cu(t, n, r), es(t, n, r, l), (r = !0));
    else if (e === null) {
      var i = t.stateNode,
        f = t.memoizedProps;
      i.props = f;
      var p = i.context,
        S = n.contextType;
      typeof S == "object" && S !== null
        ? (S = sn(S))
        : ((S = Ot(n) ? ur : Tt.current), (S = Fr(t, S)));
      var b = n.getDerivedStateFromProps,
        P =
          typeof b == "function" ||
          typeof i.getSnapshotBeforeUpdate == "function";
      (P ||
        (typeof i.UNSAFE_componentWillReceiveProps != "function" &&
          typeof i.componentWillReceiveProps != "function") ||
        ((f !== r || p !== S) && du(t, i, r, S)),
        (Gn = !1));
      var j = t.memoizedState;
      ((i.state = j),
        ko(t, r, i, l),
        (p = t.memoizedState),
        f !== r || j !== p || At.current || Gn
          ? (typeof b == "function" && (Ji(t, n, b, r), (p = t.memoizedState)),
            (f = Gn || uu(t, n, f, r, j, p, S))
              ? (P ||
                  (typeof i.UNSAFE_componentWillMount != "function" &&
                    typeof i.componentWillMount != "function") ||
                  (typeof i.componentWillMount == "function" &&
                    i.componentWillMount(),
                  typeof i.UNSAFE_componentWillMount == "function" &&
                    i.UNSAFE_componentWillMount()),
                typeof i.componentDidMount == "function" &&
                  (t.flags |= 4194308))
              : (typeof i.componentDidMount == "function" &&
                  (t.flags |= 4194308),
                (t.memoizedProps = r),
                (t.memoizedState = p)),
            (i.props = r),
            (i.state = p),
            (i.context = S),
            (r = f))
          : (typeof i.componentDidMount == "function" && (t.flags |= 4194308),
            (r = !1)));
    } else {
      ((i = t.stateNode),
        Aa(e, t),
        (f = t.memoizedProps),
        (S = t.type === t.elementType ? f : vn(t.type, f)),
        (i.props = S),
        (P = t.pendingProps),
        (j = i.context),
        (p = n.contextType),
        typeof p == "object" && p !== null
          ? (p = sn(p))
          : ((p = Ot(n) ? ur : Tt.current), (p = Fr(t, p))));
      var U = n.getDerivedStateFromProps;
      ((b =
        typeof U == "function" ||
        typeof i.getSnapshotBeforeUpdate == "function") ||
        (typeof i.UNSAFE_componentWillReceiveProps != "function" &&
          typeof i.componentWillReceiveProps != "function") ||
        ((f !== P || j !== p) && du(t, i, r, p)),
        (Gn = !1),
        (j = t.memoizedState),
        (i.state = j),
        ko(t, r, i, l));
      var Q = t.memoizedState;
      f !== P || j !== Q || At.current || Gn
        ? (typeof U == "function" && (Ji(t, n, U, r), (Q = t.memoizedState)),
          (S = Gn || uu(t, n, S, r, j, Q, p) || !1)
            ? (b ||
                (typeof i.UNSAFE_componentWillUpdate != "function" &&
                  typeof i.componentWillUpdate != "function") ||
                (typeof i.componentWillUpdate == "function" &&
                  i.componentWillUpdate(r, Q, p),
                typeof i.UNSAFE_componentWillUpdate == "function" &&
                  i.UNSAFE_componentWillUpdate(r, Q, p)),
              typeof i.componentDidUpdate == "function" && (t.flags |= 4),
              typeof i.getSnapshotBeforeUpdate == "function" &&
                (t.flags |= 1024))
            : (typeof i.componentDidUpdate != "function" ||
                (f === e.memoizedProps && j === e.memoizedState) ||
                (t.flags |= 4),
              typeof i.getSnapshotBeforeUpdate != "function" ||
                (f === e.memoizedProps && j === e.memoizedState) ||
                (t.flags |= 1024),
              (t.memoizedProps = r),
              (t.memoizedState = Q)),
          (i.props = r),
          (i.state = Q),
          (i.context = p),
          (r = S))
        : (typeof i.componentDidUpdate != "function" ||
            (f === e.memoizedProps && j === e.memoizedState) ||
            (t.flags |= 4),
          typeof i.getSnapshotBeforeUpdate != "function" ||
            (f === e.memoizedProps && j === e.memoizedState) ||
            (t.flags |= 1024),
          (r = !1));
    }
    return ls(e, t, n, r, o, l);
  }
  function ls(e, t, n, r, l, o) {
    ku(e, t);
    var i = (t.flags & 128) !== 0;
    if (!r && !i) return (l && Ea(t, n, !1), Fn(e, t, o));
    ((r = t.stateNode), (Fd.current = t));
    var f =
      i && typeof n.getDerivedStateFromError != "function" ? null : r.render();
    return (
      (t.flags |= 1),
      e !== null && i
        ? ((t.child = Hr(t, e.child, null, o)), (t.child = Hr(t, null, f, o)))
        : Lt(e, t, f, o),
      (t.memoizedState = r.state),
      l && Ea(t, n, !0),
      t.child
    );
  }
  function Nu(e) {
    var t = e.stateNode;
    (t.pendingContext
      ? Ma(e, t.pendingContext, t.pendingContext !== t.context)
      : t.context && Ma(e, t.context, !1),
      Hi(e, t.containerInfo));
  }
  function Cu(e, t, n, r, l) {
    return ($r(), Ii(l), (t.flags |= 256), Lt(e, t, n, r), t.child);
  }
  var os = { dehydrated: null, treeContext: null, retryLane: 0 };
  function is(e) {
    return { baseLanes: e, cachePool: null, transitions: null };
  }
  function Mu(e, t, n) {
    var r = t.pendingProps,
      l = ot.current,
      o = !1,
      i = (t.flags & 128) !== 0,
      f;
    if (
      ((f = i) ||
        (f = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0),
      f
        ? ((o = !0), (t.flags &= -129))
        : (e === null || e.memoizedState !== null) && (l |= 1),
      Ze(ot, l & 1),
      e === null)
    )
      return (
        _i(t),
        (e = t.memoizedState),
        e !== null && ((e = e.dehydrated), e !== null)
          ? ((t.mode & 1) === 0
              ? (t.lanes = 1)
              : e.data === "$!"
                ? (t.lanes = 8)
                : (t.lanes = 1073741824),
            null)
          : ((i = r.children),
            (e = r.fallback),
            o
              ? ((r = t.mode),
                (o = t.child),
                (i = { mode: "hidden", children: i }),
                (r & 1) === 0 && o !== null
                  ? ((o.childLanes = 0), (o.pendingProps = i))
                  : (o = Wo(i, r, 0, null)),
                (e = xr(e, r, n, null)),
                (o.return = t),
                (e.return = t),
                (o.sibling = e),
                (t.child = o),
                (t.child.memoizedState = is(n)),
                (t.memoizedState = os),
                e)
              : ss(t, i))
      );
    if (((l = e.memoizedState), l !== null && ((f = l.dehydrated), f !== null)))
      return Ad(e, t, i, r, f, l, n);
    if (o) {
      ((o = r.fallback), (i = t.mode), (l = e.child), (f = l.sibling));
      var p = { mode: "hidden", children: r.children };
      return (
        (i & 1) === 0 && t.child !== l
          ? ((r = t.child),
            (r.childLanes = 0),
            (r.pendingProps = p),
            (t.deletions = null))
          : ((r = rr(l, p)), (r.subtreeFlags = l.subtreeFlags & 14680064)),
        f !== null ? (o = rr(f, o)) : ((o = xr(o, i, n, null)), (o.flags |= 2)),
        (o.return = t),
        (r.return = t),
        (r.sibling = o),
        (t.child = r),
        (r = o),
        (o = t.child),
        (i = e.child.memoizedState),
        (i =
          i === null
            ? is(n)
            : {
                baseLanes: i.baseLanes | n,
                cachePool: null,
                transitions: i.transitions,
              }),
        (o.memoizedState = i),
        (o.childLanes = e.childLanes & ~n),
        (t.memoizedState = os),
        r
      );
    }
    return (
      (o = e.child),
      (e = o.sibling),
      (r = rr(o, { mode: "visible", children: r.children })),
      (t.mode & 1) === 0 && (r.lanes = n),
      (r.return = t),
      (r.sibling = null),
      e !== null &&
        ((n = t.deletions),
        n === null ? ((t.deletions = [e]), (t.flags |= 16)) : n.push(e)),
      (t.child = r),
      (t.memoizedState = null),
      r
    );
  }
  function ss(e, t) {
    return (
      (t = Wo({ mode: "visible", children: t }, e.mode, 0, null)),
      (t.return = e),
      (e.child = t)
    );
  }
  function To(e, t, n, r) {
    return (
      r !== null && Ii(r),
      Hr(t, e.child, null, n),
      (e = ss(t, t.pendingProps.children)),
      (e.flags |= 2),
      (t.memoizedState = null),
      e
    );
  }
  function Ad(e, t, n, r, l, o, i) {
    if (n)
      return t.flags & 256
        ? ((t.flags &= -257), (r = ts(Error(d(422)))), To(e, t, i, r))
        : t.memoizedState !== null
          ? ((t.child = e.child), (t.flags |= 128), null)
          : ((o = r.fallback),
            (l = t.mode),
            (r = Wo({ mode: "visible", children: r.children }, l, 0, null)),
            (o = xr(o, l, i, null)),
            (o.flags |= 2),
            (r.return = t),
            (o.return = t),
            (r.sibling = o),
            (t.child = r),
            (t.mode & 1) !== 0 && Hr(t, e.child, null, i),
            (t.child.memoizedState = is(i)),
            (t.memoizedState = os),
            o);
    if ((t.mode & 1) === 0) return To(e, t, i, null);
    if (l.data === "$!") {
      if (((r = l.nextSibling && l.nextSibling.dataset), r)) var f = r.dgst;
      return (
        (r = f),
        (o = Error(d(419))),
        (r = ts(o, r, void 0)),
        To(e, t, i, r)
      );
    }
    if (((f = (i & e.childLanes) !== 0), $t || f)) {
      if (((r = yt), r !== null)) {
        switch (i & -i) {
          case 4:
            l = 2;
            break;
          case 16:
            l = 8;
            break;
          case 64:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
          case 67108864:
            l = 32;
            break;
          case 536870912:
            l = 268435456;
            break;
          default:
            l = 0;
        }
        ((l = (l & (r.suspendedLanes | i)) !== 0 ? 0 : l),
          l !== 0 &&
            l !== o.retryLane &&
            ((o.retryLane = l), Ln(e, l), wn(r, e, l, -1)));
      }
      return (Ns(), (r = ts(Error(d(421)))), To(e, t, i, r));
    }
    return l.data === "$?"
      ? ((t.flags |= 128),
        (t.child = e.child),
        (t = Zd.bind(null, e)),
        (l._reactRetry = t),
        null)
      : ((e = o.treeContext),
        (Gt = Xn(l.nextSibling)),
        (Kt = t),
        (nt = !0),
        (gn = null),
        e !== null &&
          ((ln[on++] = _n),
          (ln[on++] = In),
          (ln[on++] = cr),
          (_n = e.id),
          (In = e.overflow),
          (cr = t)),
        (t = ss(t, r.children)),
        (t.flags |= 4096),
        t);
  }
  function ju(e, t, n) {
    e.lanes |= t;
    var r = e.alternate;
    (r !== null && (r.lanes |= t), Ai(e.return, t, n));
  }
  function as(e, t, n, r, l) {
    var o = e.memoizedState;
    o === null
      ? (e.memoizedState = {
          isBackwards: t,
          rendering: null,
          renderingStartTime: 0,
          last: r,
          tail: n,
          tailMode: l,
        })
      : ((o.isBackwards = t),
        (o.rendering = null),
        (o.renderingStartTime = 0),
        (o.last = r),
        (o.tail = n),
        (o.tailMode = l));
  }
  function Eu(e, t, n) {
    var r = t.pendingProps,
      l = r.revealOrder,
      o = r.tail;
    if ((Lt(e, t, r.children, n), (r = ot.current), (r & 2) !== 0))
      ((r = (r & 1) | 2), (t.flags |= 128));
    else {
      if (e !== null && (e.flags & 128) !== 0)
        e: for (e = t.child; e !== null;) {
          if (e.tag === 13) e.memoizedState !== null && ju(e, n, t);
          else if (e.tag === 19) ju(e, n, t);
          else if (e.child !== null) {
            ((e.child.return = e), (e = e.child));
            continue;
          }
          if (e === t) break e;
          for (; e.sibling === null;) {
            if (e.return === null || e.return === t) break e;
            e = e.return;
          }
          ((e.sibling.return = e.return), (e = e.sibling));
        }
      r &= 1;
    }
    if ((Ze(ot, r), (t.mode & 1) === 0)) t.memoizedState = null;
    else
      switch (l) {
        case "forwards":
          for (n = t.child, l = null; n !== null;)
            ((e = n.alternate),
              e !== null && So(e) === null && (l = n),
              (n = n.sibling));
          ((n = l),
            n === null
              ? ((l = t.child), (t.child = null))
              : ((l = n.sibling), (n.sibling = null)),
            as(t, !1, l, n, o));
          break;
        case "backwards":
          for (n = null, l = t.child, t.child = null; l !== null;) {
            if (((e = l.alternate), e !== null && So(e) === null)) {
              t.child = l;
              break;
            }
            ((e = l.sibling), (l.sibling = n), (n = l), (l = e));
          }
          as(t, !0, n, null, o);
          break;
        case "together":
          as(t, !1, null, null, void 0);
          break;
        default:
          t.memoizedState = null;
      }
    return t.child;
  }
  function Po(e, t) {
    (t.mode & 1) === 0 &&
      e !== null &&
      ((e.alternate = null), (t.alternate = null), (t.flags |= 2));
  }
  function Fn(e, t, n) {
    if (
      (e !== null && (t.dependencies = e.dependencies),
      (hr |= t.lanes),
      (n & t.childLanes) === 0)
    )
      return null;
    if (e !== null && t.child !== e.child) throw Error(d(153));
    if (t.child !== null) {
      for (
        e = t.child, n = rr(e, e.pendingProps), t.child = n, n.return = t;
        e.sibling !== null;
      )
        ((e = e.sibling),
          (n = n.sibling = rr(e, e.pendingProps)),
          (n.return = t));
      n.sibling = null;
    }
    return t.child;
  }
  function Od(e, t, n) {
    switch (t.tag) {
      case 3:
        (Nu(t), $r());
        break;
      case 5:
        Ha(t);
        break;
      case 1:
        Ot(t.type) && fo(t);
        break;
      case 4:
        Hi(t, t.stateNode.containerInfo);
        break;
      case 10:
        var r = t.type._context,
          l = t.memoizedProps.value;
        (Ze(yo, r._currentValue), (r._currentValue = l));
        break;
      case 13:
        if (((r = t.memoizedState), r !== null))
          return r.dehydrated !== null
            ? (Ze(ot, ot.current & 1), (t.flags |= 128), null)
            : (n & t.child.childLanes) !== 0
              ? Mu(e, t, n)
              : (Ze(ot, ot.current & 1),
                (e = Fn(e, t, n)),
                e !== null ? e.sibling : null);
        Ze(ot, ot.current & 1);
        break;
      case 19:
        if (((r = (n & t.childLanes) !== 0), (e.flags & 128) !== 0)) {
          if (r) return Eu(e, t, n);
          t.flags |= 128;
        }
        if (
          ((l = t.memoizedState),
          l !== null &&
            ((l.rendering = null), (l.tail = null), (l.lastEffect = null)),
          Ze(ot, ot.current),
          r)
        )
          break;
        return null;
      case 22:
      case 23:
        return ((t.lanes = 0), wu(e, t, n));
    }
    return Fn(e, t, n);
  }
  var bu, us, Tu, Pu;
  ((bu = function (e, t) {
    for (var n = t.child; n !== null;) {
      if (n.tag === 5 || n.tag === 6) e.appendChild(n.stateNode);
      else if (n.tag !== 4 && n.child !== null) {
        ((n.child.return = n), (n = n.child));
        continue;
      }
      if (n === t) break;
      for (; n.sibling === null;) {
        if (n.return === null || n.return === t) return;
        n = n.return;
      }
      ((n.sibling.return = n.return), (n = n.sibling));
    }
  }),
    (us = function () {}),
    (Tu = function (e, t, n, r) {
      var l = e.memoizedProps;
      if (l !== r) {
        ((e = t.stateNode), pr(En.current));
        var o = null;
        switch (n) {
          case "input":
            ((l = Ye(e, l)), (r = Ye(e, r)), (o = []));
            break;
          case "select":
            ((l = L({}, l, { value: void 0 })),
              (r = L({}, r, { value: void 0 })),
              (o = []));
            break;
          case "textarea":
            ((l = fn(e, l)), (r = fn(e, r)), (o = []));
            break;
          default:
            typeof l.onClick != "function" &&
              typeof r.onClick == "function" &&
              (e.onclick = ao);
        }
        bt(n, r);
        var i;
        n = null;
        for (S in l)
          if (!r.hasOwnProperty(S) && l.hasOwnProperty(S) && l[S] != null)
            if (S === "style") {
              var f = l[S];
              for (i in f) f.hasOwnProperty(i) && (n || (n = {}), (n[i] = ""));
            } else
              S !== "dangerouslySetInnerHTML" &&
                S !== "children" &&
                S !== "suppressContentEditableWarning" &&
                S !== "suppressHydrationWarning" &&
                S !== "autoFocus" &&
                (v.hasOwnProperty(S)
                  ? o || (o = [])
                  : (o = o || []).push(S, null));
        for (S in r) {
          var p = r[S];
          if (
            ((f = l != null ? l[S] : void 0),
            r.hasOwnProperty(S) && p !== f && (p != null || f != null))
          )
            if (S === "style")
              if (f) {
                for (i in f)
                  !f.hasOwnProperty(i) ||
                    (p && p.hasOwnProperty(i)) ||
                    (n || (n = {}), (n[i] = ""));
                for (i in p)
                  p.hasOwnProperty(i) &&
                    f[i] !== p[i] &&
                    (n || (n = {}), (n[i] = p[i]));
              } else (n || (o || (o = []), o.push(S, n)), (n = p));
            else
              S === "dangerouslySetInnerHTML"
                ? ((p = p ? p.__html : void 0),
                  (f = f ? f.__html : void 0),
                  p != null && f !== p && (o = o || []).push(S, p))
                : S === "children"
                  ? (typeof p != "string" && typeof p != "number") ||
                    (o = o || []).push(S, "" + p)
                  : S !== "suppressContentEditableWarning" &&
                    S !== "suppressHydrationWarning" &&
                    (v.hasOwnProperty(S)
                      ? (p != null && S === "onScroll" && et("scroll", e),
                        o || f === p || (o = []))
                      : (o = o || []).push(S, p));
        }
        n && (o = o || []).push("style", n);
        var S = o;
        (t.updateQueue = S) && (t.flags |= 4);
      }
    }),
    (Pu = function (e, t, n, r) {
      n !== r && (t.flags |= 4);
    }));
  function Il(e, t) {
    if (!nt)
      switch (e.tailMode) {
        case "hidden":
          t = e.tail;
          for (var n = null; t !== null;)
            (t.alternate !== null && (n = t), (t = t.sibling));
          n === null ? (e.tail = null) : (n.sibling = null);
          break;
        case "collapsed":
          n = e.tail;
          for (var r = null; n !== null;)
            (n.alternate !== null && (r = n), (n = n.sibling));
          r === null
            ? t || e.tail === null
              ? (e.tail = null)
              : (e.tail.sibling = null)
            : (r.sibling = null);
      }
  }
  function zt(e) {
    var t = e.alternate !== null && e.alternate.child === e.child,
      n = 0,
      r = 0;
    if (t)
      for (var l = e.child; l !== null;)
        ((n |= l.lanes | l.childLanes),
          (r |= l.subtreeFlags & 14680064),
          (r |= l.flags & 14680064),
          (l.return = e),
          (l = l.sibling));
    else
      for (l = e.child; l !== null;)
        ((n |= l.lanes | l.childLanes),
          (r |= l.subtreeFlags),
          (r |= l.flags),
          (l.return = e),
          (l = l.sibling));
    return ((e.subtreeFlags |= r), (e.childLanes = n), t);
  }
  function $d(e, t, n) {
    var r = t.pendingProps;
    switch ((zi(t), t.tag)) {
      case 2:
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return (zt(t), null);
      case 1:
        return (Ot(t.type) && co(), zt(t), null);
      case 3:
        return (
          (r = t.stateNode),
          Vr(),
          tt(At),
          tt(Tt),
          Vi(),
          r.pendingContext &&
            ((r.context = r.pendingContext), (r.pendingContext = null)),
          (e === null || e.child === null) &&
            (go(t)
              ? (t.flags |= 4)
              : e === null ||
                (e.memoizedState.isDehydrated && (t.flags & 256) === 0) ||
                ((t.flags |= 1024), gn !== null && (ws(gn), (gn = null)))),
          us(e, t),
          zt(t),
          null
        );
      case 5:
        Wi(t);
        var l = pr(Tl.current);
        if (((n = t.type), e !== null && t.stateNode != null))
          (Tu(e, t, n, r, l),
            e.ref !== t.ref && ((t.flags |= 512), (t.flags |= 2097152)));
        else {
          if (!r) {
            if (t.stateNode === null) throw Error(d(166));
            return (zt(t), null);
          }
          if (((e = pr(En.current)), go(t))) {
            ((r = t.stateNode), (n = t.type));
            var o = t.memoizedProps;
            switch (((r[jn] = t), (r[Cl] = o), (e = (t.mode & 1) !== 0), n)) {
              case "dialog":
                (et("cancel", r), et("close", r));
                break;
              case "iframe":
              case "object":
              case "embed":
                et("load", r);
                break;
              case "video":
              case "audio":
                for (l = 0; l < kl.length; l++) et(kl[l], r);
                break;
              case "source":
                et("error", r);
                break;
              case "img":
              case "image":
              case "link":
                (et("error", r), et("load", r));
                break;
              case "details":
                et("toggle", r);
                break;
              case "input":
                (wt(r, o), et("invalid", r));
                break;
              case "select":
                ((r._wrapperState = { wasMultiple: !!o.multiple }),
                  et("invalid", r));
                break;
              case "textarea":
                (kn(r, o), et("invalid", r));
            }
            (bt(n, o), (l = null));
            for (var i in o)
              if (o.hasOwnProperty(i)) {
                var f = o[i];
                i === "children"
                  ? typeof f == "string"
                    ? r.textContent !== f &&
                      (o.suppressHydrationWarning !== !0 &&
                        so(r.textContent, f, e),
                      (l = ["children", f]))
                    : typeof f == "number" &&
                      r.textContent !== "" + f &&
                      (o.suppressHydrationWarning !== !0 &&
                        so(r.textContent, f, e),
                      (l = ["children", "" + f]))
                  : v.hasOwnProperty(i) &&
                    f != null &&
                    i === "onScroll" &&
                    et("scroll", r);
              }
            switch (n) {
              case "input":
                (lt(r), qt(r, o, !0));
                break;
              case "textarea":
                (lt(r), Nn(r));
                break;
              case "select":
              case "option":
                break;
              default:
                typeof o.onClick == "function" && (r.onclick = ao);
            }
            ((r = l), (t.updateQueue = r), r !== null && (t.flags |= 4));
          } else {
            ((i = l.nodeType === 9 ? l : l.ownerDocument),
              e === "http://www.w3.org/1999/xhtml" && (e = or(n)),
              e === "http://www.w3.org/1999/xhtml"
                ? n === "script"
                  ? ((e = i.createElement("div")),
                    (e.innerHTML = "<script><\/script>"),
                    (e = e.removeChild(e.firstChild)))
                  : typeof r.is == "string"
                    ? (e = i.createElement(n, { is: r.is }))
                    : ((e = i.createElement(n)),
                      n === "select" &&
                        ((i = e),
                        r.multiple
                          ? (i.multiple = !0)
                          : r.size && (i.size = r.size)))
                : (e = i.createElementNS(e, n)),
              (e[jn] = t),
              (e[Cl] = r),
              bu(e, t, !1, !1),
              (t.stateNode = e));
            e: {
              switch (((i = dt(n, r)), n)) {
                case "dialog":
                  (et("cancel", e), et("close", e), (l = r));
                  break;
                case "iframe":
                case "object":
                case "embed":
                  (et("load", e), (l = r));
                  break;
                case "video":
                case "audio":
                  for (l = 0; l < kl.length; l++) et(kl[l], e);
                  l = r;
                  break;
                case "source":
                  (et("error", e), (l = r));
                  break;
                case "img":
                case "image":
                case "link":
                  (et("error", e), et("load", e), (l = r));
                  break;
                case "details":
                  (et("toggle", e), (l = r));
                  break;
                case "input":
                  (wt(e, r), (l = Ye(e, r)), et("invalid", e));
                  break;
                case "option":
                  l = r;
                  break;
                case "select":
                  ((e._wrapperState = { wasMultiple: !!r.multiple }),
                    (l = L({}, r, { value: void 0 })),
                    et("invalid", e));
                  break;
                case "textarea":
                  (kn(e, r), (l = fn(e, r)), et("invalid", e));
                  break;
                default:
                  l = r;
              }
              (bt(n, l), (f = l));
              for (o in f)
                if (f.hasOwnProperty(o)) {
                  var p = f[o];
                  o === "style"
                    ? qr(e, p)
                    : o === "dangerouslySetInnerHTML"
                      ? ((p = p ? p.__html : void 0), p != null && ir(e, p))
                      : o === "children"
                        ? typeof p == "string"
                          ? (n !== "textarea" || p !== "") && Pn(e, p)
                          : typeof p == "number" && Pn(e, "" + p)
                        : o !== "suppressContentEditableWarning" &&
                          o !== "suppressHydrationWarning" &&
                          o !== "autoFocus" &&
                          (v.hasOwnProperty(o)
                            ? p != null && o === "onScroll" && et("scroll", e)
                            : p != null && we(e, o, p, i));
                }
              switch (n) {
                case "input":
                  (lt(e), qt(e, r, !1));
                  break;
                case "textarea":
                  (lt(e), Nn(e));
                  break;
                case "option":
                  r.value != null && e.setAttribute("value", "" + Fe(r.value));
                  break;
                case "select":
                  ((e.multiple = !!r.multiple),
                    (o = r.value),
                    o != null
                      ? Et(e, !!r.multiple, o, !1)
                      : r.defaultValue != null &&
                        Et(e, !!r.multiple, r.defaultValue, !0));
                  break;
                default:
                  typeof l.onClick == "function" && (e.onclick = ao);
              }
              switch (n) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  r = !!r.autoFocus;
                  break e;
                case "img":
                  r = !0;
                  break e;
                default:
                  r = !1;
              }
            }
            r && (t.flags |= 4);
          }
          t.ref !== null && ((t.flags |= 512), (t.flags |= 2097152));
        }
        return (zt(t), null);
      case 6:
        if (e && t.stateNode != null) Pu(e, t, e.memoizedProps, r);
        else {
          if (typeof r != "string" && t.stateNode === null) throw Error(d(166));
          if (((n = pr(Tl.current)), pr(En.current), go(t))) {
            if (
              ((r = t.stateNode),
              (n = t.memoizedProps),
              (r[jn] = t),
              (o = r.nodeValue !== n) && ((e = Kt), e !== null))
            )
              switch (e.tag) {
                case 3:
                  so(r.nodeValue, n, (e.mode & 1) !== 0);
                  break;
                case 5:
                  e.memoizedProps.suppressHydrationWarning !== !0 &&
                    so(r.nodeValue, n, (e.mode & 1) !== 0);
              }
            o && (t.flags |= 4);
          } else
            ((r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r)),
              (r[jn] = t),
              (t.stateNode = r));
        }
        return (zt(t), null);
      case 13:
        if (
          (tt(ot),
          (r = t.memoizedState),
          e === null ||
            (e.memoizedState !== null && e.memoizedState.dehydrated !== null))
        ) {
          if (nt && Gt !== null && (t.mode & 1) !== 0 && (t.flags & 128) === 0)
            (_a(), $r(), (t.flags |= 98560), (o = !1));
          else if (((o = go(t)), r !== null && r.dehydrated !== null)) {
            if (e === null) {
              if (!o) throw Error(d(318));
              if (
                ((o = t.memoizedState),
                (o = o !== null ? o.dehydrated : null),
                !o)
              )
                throw Error(d(317));
              o[jn] = t;
            } else
              ($r(),
                (t.flags & 128) === 0 && (t.memoizedState = null),
                (t.flags |= 4));
            (zt(t), (o = !1));
          } else (gn !== null && (ws(gn), (gn = null)), (o = !0));
          if (!o) return t.flags & 65536 ? t : null;
        }
        return (t.flags & 128) !== 0
          ? ((t.lanes = n), t)
          : ((r = r !== null),
            r !== (e !== null && e.memoizedState !== null) &&
              r &&
              ((t.child.flags |= 8192),
              (t.mode & 1) !== 0 &&
                (e === null || (ot.current & 1) !== 0
                  ? mt === 0 && (mt = 3)
                  : Ns())),
            t.updateQueue !== null && (t.flags |= 4),
            zt(t),
            null);
      case 4:
        return (
          Vr(),
          us(e, t),
          e === null && Sl(t.stateNode.containerInfo),
          zt(t),
          null
        );
      case 10:
        return (Fi(t.type._context), zt(t), null);
      case 17:
        return (Ot(t.type) && co(), zt(t), null);
      case 19:
        if ((tt(ot), (o = t.memoizedState), o === null)) return (zt(t), null);
        if (((r = (t.flags & 128) !== 0), (i = o.rendering), i === null))
          if (r) Il(o, !1);
          else {
            if (mt !== 0 || (e !== null && (e.flags & 128) !== 0))
              for (e = t.child; e !== null;) {
                if (((i = So(e)), i !== null)) {
                  for (
                    t.flags |= 128,
                      Il(o, !1),
                      r = i.updateQueue,
                      r !== null && ((t.updateQueue = r), (t.flags |= 4)),
                      t.subtreeFlags = 0,
                      r = n,
                      n = t.child;
                    n !== null;
                  )
                    ((o = n),
                      (e = r),
                      (o.flags &= 14680066),
                      (i = o.alternate),
                      i === null
                        ? ((o.childLanes = 0),
                          (o.lanes = e),
                          (o.child = null),
                          (o.subtreeFlags = 0),
                          (o.memoizedProps = null),
                          (o.memoizedState = null),
                          (o.updateQueue = null),
                          (o.dependencies = null),
                          (o.stateNode = null))
                        : ((o.childLanes = i.childLanes),
                          (o.lanes = i.lanes),
                          (o.child = i.child),
                          (o.subtreeFlags = 0),
                          (o.deletions = null),
                          (o.memoizedProps = i.memoizedProps),
                          (o.memoizedState = i.memoizedState),
                          (o.updateQueue = i.updateQueue),
                          (o.type = i.type),
                          (e = i.dependencies),
                          (o.dependencies =
                            e === null
                              ? null
                              : {
                                  lanes: e.lanes,
                                  firstContext: e.firstContext,
                                })),
                      (n = n.sibling));
                  return (Ze(ot, (ot.current & 1) | 2), t.child);
                }
                e = e.sibling;
              }
            o.tail !== null &&
              w() > Qr &&
              ((t.flags |= 128), (r = !0), Il(o, !1), (t.lanes = 4194304));
          }
        else {
          if (!r)
            if (((e = So(i)), e !== null)) {
              if (
                ((t.flags |= 128),
                (r = !0),
                (n = e.updateQueue),
                n !== null && ((t.updateQueue = n), (t.flags |= 4)),
                Il(o, !0),
                o.tail === null &&
                  o.tailMode === "hidden" &&
                  !i.alternate &&
                  !nt)
              )
                return (zt(t), null);
            } else
              2 * w() - o.renderingStartTime > Qr &&
                n !== 1073741824 &&
                ((t.flags |= 128), (r = !0), Il(o, !1), (t.lanes = 4194304));
          o.isBackwards
            ? ((i.sibling = t.child), (t.child = i))
            : ((n = o.last),
              n !== null ? (n.sibling = i) : (t.child = i),
              (o.last = i));
        }
        return o.tail !== null
          ? ((t = o.tail),
            (o.rendering = t),
            (o.tail = t.sibling),
            (o.renderingStartTime = w()),
            (t.sibling = null),
            (n = ot.current),
            Ze(ot, r ? (n & 1) | 2 : n & 1),
            t)
          : (zt(t), null);
      case 22:
      case 23:
        return (
          Ss(),
          (r = t.memoizedState !== null),
          e !== null && (e.memoizedState !== null) !== r && (t.flags |= 8192),
          r && (t.mode & 1) !== 0
            ? (Zt & 1073741824) !== 0 &&
              (zt(t), t.subtreeFlags & 6 && (t.flags |= 8192))
            : zt(t),
          null
        );
      case 24:
        return null;
      case 25:
        return null;
    }
    throw Error(d(156, t.tag));
  }
  function Hd(e, t) {
    switch ((zi(t), t.tag)) {
      case 1:
        return (
          Ot(t.type) && co(),
          (e = t.flags),
          e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
        );
      case 3:
        return (
          Vr(),
          tt(At),
          tt(Tt),
          Vi(),
          (e = t.flags),
          (e & 65536) !== 0 && (e & 128) === 0
            ? ((t.flags = (e & -65537) | 128), t)
            : null
        );
      case 5:
        return (Wi(t), null);
      case 13:
        if (
          (tt(ot), (e = t.memoizedState), e !== null && e.dehydrated !== null)
        ) {
          if (t.alternate === null) throw Error(d(340));
          $r();
        }
        return (
          (e = t.flags),
          e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
        );
      case 19:
        return (tt(ot), null);
      case 4:
        return (Vr(), null);
      case 10:
        return (Fi(t.type._context), null);
      case 22:
      case 23:
        return (Ss(), null);
      case 24:
        return null;
      default:
        return null;
    }
  }
  var zo = !1,
    Rt = !1,
    Wd = typeof WeakSet == "function" ? WeakSet : Set,
    Y = null;
  function Xr(e, t) {
    var n = e.ref;
    if (n !== null)
      if (typeof n == "function")
        try {
          n(null);
        } catch (r) {
          st(e, t, r);
        }
      else n.current = null;
  }
  function cs(e, t, n) {
    try {
      n();
    } catch (r) {
      st(e, t, r);
    }
  }
  var zu = !1;
  function Ud(e, t) {
    if (((Si = Gl), (e = ua()), mi(e))) {
      if ("selectionStart" in e)
        var n = { start: e.selectionStart, end: e.selectionEnd };
      else
        e: {
          n = ((n = e.ownerDocument) && n.defaultView) || window;
          var r = n.getSelection && n.getSelection();
          if (r && r.rangeCount !== 0) {
            n = r.anchorNode;
            var l = r.anchorOffset,
              o = r.focusNode;
            r = r.focusOffset;
            try {
              (n.nodeType, o.nodeType);
            } catch {
              n = null;
              break e;
            }
            var i = 0,
              f = -1,
              p = -1,
              S = 0,
              b = 0,
              P = e,
              j = null;
            t: for (;;) {
              for (
                var U;
                P !== n || (l !== 0 && P.nodeType !== 3) || (f = i + l),
                  P !== o || (r !== 0 && P.nodeType !== 3) || (p = i + r),
                  P.nodeType === 3 && (i += P.nodeValue.length),
                  (U = P.firstChild) !== null;
              )
                ((j = P), (P = U));
              for (;;) {
                if (P === e) break t;
                if (
                  (j === n && ++S === l && (f = i),
                  j === o && ++b === r && (p = i),
                  (U = P.nextSibling) !== null)
                )
                  break;
                ((P = j), (j = P.parentNode));
              }
              P = U;
            }
            n = f === -1 || p === -1 ? null : { start: f, end: p };
          } else n = null;
        }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (
      Ni = { focusedElem: e, selectionRange: n }, Gl = !1, Y = t;
      Y !== null;
    )
      if (((t = Y), (e = t.child), (t.subtreeFlags & 1028) !== 0 && e !== null))
        ((e.return = t), (Y = e));
      else
        for (; Y !== null;) {
          t = Y;
          try {
            var Q = t.alternate;
            if ((t.flags & 1024) !== 0)
              switch (t.tag) {
                case 0:
                case 11:
                case 15:
                  break;
                case 1:
                  if (Q !== null) {
                    var G = Q.memoizedProps,
                      ut = Q.memoizedState,
                      x = t.stateNode,
                      m = x.getSnapshotBeforeUpdate(
                        t.elementType === t.type ? G : vn(t.type, G),
                        ut,
                      );
                    x.__reactInternalSnapshotBeforeUpdate = m;
                  }
                  break;
                case 3:
                  var k = t.stateNode.containerInfo;
                  k.nodeType === 1
                    ? (k.textContent = "")
                    : k.nodeType === 9 &&
                      k.documentElement &&
                      k.removeChild(k.documentElement);
                  break;
                case 5:
                case 6:
                case 4:
                case 17:
                  break;
                default:
                  throw Error(d(163));
              }
          } catch (D) {
            st(t, t.return, D);
          }
          if (((e = t.sibling), e !== null)) {
            ((e.return = t.return), (Y = e));
            break;
          }
          Y = t.return;
        }
    return ((Q = zu), (zu = !1), Q);
  }
  function Ll(e, t, n) {
    var r = t.updateQueue;
    if (((r = r !== null ? r.lastEffect : null), r !== null)) {
      var l = (r = r.next);
      do {
        if ((l.tag & e) === e) {
          var o = l.destroy;
          ((l.destroy = void 0), o !== void 0 && cs(t, n, o));
        }
        l = l.next;
      } while (l !== r);
    }
  }
  function Ro(e, t) {
    if (
      ((t = t.updateQueue), (t = t !== null ? t.lastEffect : null), t !== null)
    ) {
      var n = (t = t.next);
      do {
        if ((n.tag & e) === e) {
          var r = n.create;
          n.destroy = r();
        }
        n = n.next;
      } while (n !== t);
    }
  }
  function ds(e) {
    var t = e.ref;
    if (t !== null) {
      var n = e.stateNode;
      switch (e.tag) {
        case 5:
          e = n;
          break;
        default:
          e = n;
      }
      typeof t == "function" ? t(e) : (t.current = e);
    }
  }
  function Ru(e) {
    var t = e.alternate;
    (t !== null && ((e.alternate = null), Ru(t)),
      (e.child = null),
      (e.deletions = null),
      (e.sibling = null),
      e.tag === 5 &&
        ((t = e.stateNode),
        t !== null &&
          (delete t[jn],
          delete t[Cl],
          delete t[Ei],
          delete t[Md],
          delete t[jd])),
      (e.stateNode = null),
      (e.return = null),
      (e.dependencies = null),
      (e.memoizedProps = null),
      (e.memoizedState = null),
      (e.pendingProps = null),
      (e.stateNode = null),
      (e.updateQueue = null));
  }
  function _u(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 4;
  }
  function Iu(e) {
    e: for (;;) {
      for (; e.sibling === null;) {
        if (e.return === null || _u(e.return)) return null;
        e = e.return;
      }
      for (
        e.sibling.return = e.return, e = e.sibling;
        e.tag !== 5 && e.tag !== 6 && e.tag !== 18;
      ) {
        if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
        ((e.child.return = e), (e = e.child));
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function fs(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6)
      ((e = e.stateNode),
        t
          ? n.nodeType === 8
            ? n.parentNode.insertBefore(e, t)
            : n.insertBefore(e, t)
          : (n.nodeType === 8
              ? ((t = n.parentNode), t.insertBefore(e, n))
              : ((t = n), t.appendChild(e)),
            (n = n._reactRootContainer),
            n != null || t.onclick !== null || (t.onclick = ao)));
    else if (r !== 4 && ((e = e.child), e !== null))
      for (fs(e, t, n), e = e.sibling; e !== null;)
        (fs(e, t, n), (e = e.sibling));
  }
  function ps(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6)
      ((e = e.stateNode), t ? n.insertBefore(e, t) : n.appendChild(e));
    else if (r !== 4 && ((e = e.child), e !== null))
      for (ps(e, t, n), e = e.sibling; e !== null;)
        (ps(e, t, n), (e = e.sibling));
  }
  var Ct = null,
    yn = !1;
  function qn(e, t, n) {
    for (n = n.child; n !== null;) (Lu(e, t, n), (n = n.sibling));
  }
  function Lu(e, t, n) {
    if (_e && typeof _e.onCommitFiberUnmount == "function")
      try {
        _e.onCommitFiberUnmount(ke, n);
      } catch {}
    switch (n.tag) {
      case 5:
        Rt || Xr(n, t);
      case 6:
        var r = Ct,
          l = yn;
        ((Ct = null),
          qn(e, t, n),
          (Ct = r),
          (yn = l),
          Ct !== null &&
            (yn
              ? ((e = Ct),
                (n = n.stateNode),
                e.nodeType === 8
                  ? e.parentNode.removeChild(n)
                  : e.removeChild(n))
              : Ct.removeChild(n.stateNode)));
        break;
      case 18:
        Ct !== null &&
          (yn
            ? ((e = Ct),
              (n = n.stateNode),
              e.nodeType === 8
                ? ji(e.parentNode, n)
                : e.nodeType === 1 && ji(e, n),
              pl(e))
            : ji(Ct, n.stateNode));
        break;
      case 4:
        ((r = Ct),
          (l = yn),
          (Ct = n.stateNode.containerInfo),
          (yn = !0),
          qn(e, t, n),
          (Ct = r),
          (yn = l));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        if (
          !Rt &&
          ((r = n.updateQueue), r !== null && ((r = r.lastEffect), r !== null))
        ) {
          l = r = r.next;
          do {
            var o = l,
              i = o.destroy;
            ((o = o.tag),
              i !== void 0 && ((o & 2) !== 0 || (o & 4) !== 0) && cs(n, t, i),
              (l = l.next));
          } while (l !== r);
        }
        qn(e, t, n);
        break;
      case 1:
        if (
          !Rt &&
          (Xr(n, t),
          (r = n.stateNode),
          typeof r.componentWillUnmount == "function")
        )
          try {
            ((r.props = n.memoizedProps),
              (r.state = n.memoizedState),
              r.componentWillUnmount());
          } catch (f) {
            st(n, t, f);
          }
        qn(e, t, n);
        break;
      case 21:
        qn(e, t, n);
        break;
      case 22:
        n.mode & 1
          ? ((Rt = (r = Rt) || n.memoizedState !== null), qn(e, t, n), (Rt = r))
          : qn(e, t, n);
        break;
      default:
        qn(e, t, n);
    }
  }
  function Du(e) {
    var t = e.updateQueue;
    if (t !== null) {
      e.updateQueue = null;
      var n = e.stateNode;
      (n === null && (n = e.stateNode = new Wd()),
        t.forEach(function (r) {
          var l = qd.bind(null, e, r);
          n.has(r) || (n.add(r), r.then(l, l));
        }));
    }
  }
  function xn(e, t) {
    var n = t.deletions;
    if (n !== null)
      for (var r = 0; r < n.length; r++) {
        var l = n[r];
        try {
          var o = e,
            i = t,
            f = i;
          e: for (; f !== null;) {
            switch (f.tag) {
              case 5:
                ((Ct = f.stateNode), (yn = !1));
                break e;
              case 3:
                ((Ct = f.stateNode.containerInfo), (yn = !0));
                break e;
              case 4:
                ((Ct = f.stateNode.containerInfo), (yn = !0));
                break e;
            }
            f = f.return;
          }
          if (Ct === null) throw Error(d(160));
          (Lu(o, i, l), (Ct = null), (yn = !1));
          var p = l.alternate;
          (p !== null && (p.return = null), (l.return = null));
        } catch (S) {
          st(l, t, S);
        }
      }
    if (t.subtreeFlags & 12854)
      for (t = t.child; t !== null;) (Fu(t, e), (t = t.sibling));
  }
  function Fu(e, t) {
    var n = e.alternate,
      r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if ((xn(t, e), Tn(e), r & 4)) {
          try {
            (Ll(3, e, e.return), Ro(3, e));
          } catch (G) {
            st(e, e.return, G);
          }
          try {
            Ll(5, e, e.return);
          } catch (G) {
            st(e, e.return, G);
          }
        }
        break;
      case 1:
        (xn(t, e), Tn(e), r & 512 && n !== null && Xr(n, n.return));
        break;
      case 5:
        if (
          (xn(t, e),
          Tn(e),
          r & 512 && n !== null && Xr(n, n.return),
          e.flags & 32)
        ) {
          var l = e.stateNode;
          try {
            Pn(l, "");
          } catch (G) {
            st(e, e.return, G);
          }
        }
        if (r & 4 && ((l = e.stateNode), l != null)) {
          var o = e.memoizedProps,
            i = n !== null ? n.memoizedProps : o,
            f = e.type,
            p = e.updateQueue;
          if (((e.updateQueue = null), p !== null))
            try {
              (f === "input" &&
                o.type === "radio" &&
                o.name != null &&
                jt(l, o),
                dt(f, i));
              var S = dt(f, o);
              for (i = 0; i < p.length; i += 2) {
                var b = p[i],
                  P = p[i + 1];
                b === "style"
                  ? qr(l, P)
                  : b === "dangerouslySetInnerHTML"
                    ? ir(l, P)
                    : b === "children"
                      ? Pn(l, P)
                      : we(l, b, P, S);
              }
              switch (f) {
                case "input":
                  Re(l, o);
                  break;
                case "textarea":
                  Sn(l, o);
                  break;
                case "select":
                  var j = l._wrapperState.wasMultiple;
                  l._wrapperState.wasMultiple = !!o.multiple;
                  var U = o.value;
                  U != null
                    ? Et(l, !!o.multiple, U, !1)
                    : j !== !!o.multiple &&
                      (o.defaultValue != null
                        ? Et(l, !!o.multiple, o.defaultValue, !0)
                        : Et(l, !!o.multiple, o.multiple ? [] : "", !1));
              }
              l[Cl] = o;
            } catch (G) {
              st(e, e.return, G);
            }
        }
        break;
      case 6:
        if ((xn(t, e), Tn(e), r & 4)) {
          if (e.stateNode === null) throw Error(d(162));
          ((l = e.stateNode), (o = e.memoizedProps));
          try {
            l.nodeValue = o;
          } catch (G) {
            st(e, e.return, G);
          }
        }
        break;
      case 3:
        if (
          (xn(t, e), Tn(e), r & 4 && n !== null && n.memoizedState.isDehydrated)
        )
          try {
            pl(t.containerInfo);
          } catch (G) {
            st(e, e.return, G);
          }
        break;
      case 4:
        (xn(t, e), Tn(e));
        break;
      case 13:
        (xn(t, e),
          Tn(e),
          (l = e.child),
          l.flags & 8192 &&
            ((o = l.memoizedState !== null),
            (l.stateNode.isHidden = o),
            !o ||
              (l.alternate !== null && l.alternate.memoizedState !== null) ||
              (gs = w())),
          r & 4 && Du(e));
        break;
      case 22:
        if (
          ((b = n !== null && n.memoizedState !== null),
          e.mode & 1 ? ((Rt = (S = Rt) || b), xn(t, e), (Rt = S)) : xn(t, e),
          Tn(e),
          r & 8192)
        ) {
          if (
            ((S = e.memoizedState !== null),
            (e.stateNode.isHidden = S) && !b && (e.mode & 1) !== 0)
          )
            for (Y = e, b = e.child; b !== null;) {
              for (P = Y = b; Y !== null;) {
                switch (((j = Y), (U = j.child), j.tag)) {
                  case 0:
                  case 11:
                  case 14:
                  case 15:
                    Ll(4, j, j.return);
                    break;
                  case 1:
                    Xr(j, j.return);
                    var Q = j.stateNode;
                    if (typeof Q.componentWillUnmount == "function") {
                      ((r = j), (n = j.return));
                      try {
                        ((t = r),
                          (Q.props = t.memoizedProps),
                          (Q.state = t.memoizedState),
                          Q.componentWillUnmount());
                      } catch (G) {
                        st(r, n, G);
                      }
                    }
                    break;
                  case 5:
                    Xr(j, j.return);
                    break;
                  case 22:
                    if (j.memoizedState !== null) {
                      $u(P);
                      continue;
                    }
                }
                U !== null ? ((U.return = j), (Y = U)) : $u(P);
              }
              b = b.sibling;
            }
          e: for (b = null, P = e; ;) {
            if (P.tag === 5) {
              if (b === null) {
                b = P;
                try {
                  ((l = P.stateNode),
                    S
                      ? ((o = l.style),
                        typeof o.setProperty == "function"
                          ? o.setProperty("display", "none", "important")
                          : (o.display = "none"))
                      : ((f = P.stateNode),
                        (p = P.memoizedProps.style),
                        (i =
                          p != null && p.hasOwnProperty("display")
                            ? p.display
                            : null),
                        (f.style.display = en("display", i))));
                } catch (G) {
                  st(e, e.return, G);
                }
              }
            } else if (P.tag === 6) {
              if (b === null)
                try {
                  P.stateNode.nodeValue = S ? "" : P.memoizedProps;
                } catch (G) {
                  st(e, e.return, G);
                }
            } else if (
              ((P.tag !== 22 && P.tag !== 23) ||
                P.memoizedState === null ||
                P === e) &&
              P.child !== null
            ) {
              ((P.child.return = P), (P = P.child));
              continue;
            }
            if (P === e) break e;
            for (; P.sibling === null;) {
              if (P.return === null || P.return === e) break e;
              (b === P && (b = null), (P = P.return));
            }
            (b === P && (b = null),
              (P.sibling.return = P.return),
              (P = P.sibling));
          }
        }
        break;
      case 19:
        (xn(t, e), Tn(e), r & 4 && Du(e));
        break;
      case 21:
        break;
      default:
        (xn(t, e), Tn(e));
    }
  }
  function Tn(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        e: {
          for (var n = e.return; n !== null;) {
            if (_u(n)) {
              var r = n;
              break e;
            }
            n = n.return;
          }
          throw Error(d(160));
        }
        switch (r.tag) {
          case 5:
            var l = r.stateNode;
            r.flags & 32 && (Pn(l, ""), (r.flags &= -33));
            var o = Iu(e);
            ps(e, o, l);
            break;
          case 3:
          case 4:
            var i = r.stateNode.containerInfo,
              f = Iu(e);
            fs(e, f, i);
            break;
          default:
            throw Error(d(161));
        }
      } catch (p) {
        st(e, e.return, p);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Vd(e, t, n) {
    ((Y = e), Au(e));
  }
  function Au(e, t, n) {
    for (var r = (e.mode & 1) !== 0; Y !== null;) {
      var l = Y,
        o = l.child;
      if (l.tag === 22 && r) {
        var i = l.memoizedState !== null || zo;
        if (!i) {
          var f = l.alternate,
            p = (f !== null && f.memoizedState !== null) || Rt;
          f = zo;
          var S = Rt;
          if (((zo = i), (Rt = p) && !S))
            for (Y = l; Y !== null;)
              ((i = Y),
                (p = i.child),
                i.tag === 22 && i.memoizedState !== null
                  ? Hu(l)
                  : p !== null
                    ? ((p.return = i), (Y = p))
                    : Hu(l));
          for (; o !== null;) ((Y = o), Au(o), (o = o.sibling));
          ((Y = l), (zo = f), (Rt = S));
        }
        Ou(e);
      } else
        (l.subtreeFlags & 8772) !== 0 && o !== null
          ? ((o.return = l), (Y = o))
          : Ou(e);
    }
  }
  function Ou(e) {
    for (; Y !== null;) {
      var t = Y;
      if ((t.flags & 8772) !== 0) {
        var n = t.alternate;
        try {
          if ((t.flags & 8772) !== 0)
            switch (t.tag) {
              case 0:
              case 11:
              case 15:
                Rt || Ro(5, t);
                break;
              case 1:
                var r = t.stateNode;
                if (t.flags & 4 && !Rt)
                  if (n === null) r.componentDidMount();
                  else {
                    var l =
                      t.elementType === t.type
                        ? n.memoizedProps
                        : vn(t.type, n.memoizedProps);
                    r.componentDidUpdate(
                      l,
                      n.memoizedState,
                      r.__reactInternalSnapshotBeforeUpdate,
                    );
                  }
                var o = t.updateQueue;
                o !== null && $a(t, o, r);
                break;
              case 3:
                var i = t.updateQueue;
                if (i !== null) {
                  if (((n = null), t.child !== null))
                    switch (t.child.tag) {
                      case 5:
                        n = t.child.stateNode;
                        break;
                      case 1:
                        n = t.child.stateNode;
                    }
                  $a(t, i, n);
                }
                break;
              case 5:
                var f = t.stateNode;
                if (n === null && t.flags & 4) {
                  n = f;
                  var p = t.memoizedProps;
                  switch (t.type) {
                    case "button":
                    case "input":
                    case "select":
                    case "textarea":
                      p.autoFocus && n.focus();
                      break;
                    case "img":
                      p.src && (n.src = p.src);
                  }
                }
                break;
              case 6:
                break;
              case 4:
                break;
              case 12:
                break;
              case 13:
                if (t.memoizedState === null) {
                  var S = t.alternate;
                  if (S !== null) {
                    var b = S.memoizedState;
                    if (b !== null) {
                      var P = b.dehydrated;
                      P !== null && pl(P);
                    }
                  }
                }
                break;
              case 19:
              case 17:
              case 21:
              case 22:
              case 23:
              case 25:
                break;
              default:
                throw Error(d(163));
            }
          Rt || (t.flags & 512 && ds(t));
        } catch (j) {
          st(t, t.return, j);
        }
      }
      if (t === e) {
        Y = null;
        break;
      }
      if (((n = t.sibling), n !== null)) {
        ((n.return = t.return), (Y = n));
        break;
      }
      Y = t.return;
    }
  }
  function $u(e) {
    for (; Y !== null;) {
      var t = Y;
      if (t === e) {
        Y = null;
        break;
      }
      var n = t.sibling;
      if (n !== null) {
        ((n.return = t.return), (Y = n));
        break;
      }
      Y = t.return;
    }
  }
  function Hu(e) {
    for (; Y !== null;) {
      var t = Y;
      try {
        switch (t.tag) {
          case 0:
          case 11:
          case 15:
            var n = t.return;
            try {
              Ro(4, t);
            } catch (p) {
              st(t, n, p);
            }
            break;
          case 1:
            var r = t.stateNode;
            if (typeof r.componentDidMount == "function") {
              var l = t.return;
              try {
                r.componentDidMount();
              } catch (p) {
                st(t, l, p);
              }
            }
            var o = t.return;
            try {
              ds(t);
            } catch (p) {
              st(t, o, p);
            }
            break;
          case 5:
            var i = t.return;
            try {
              ds(t);
            } catch (p) {
              st(t, i, p);
            }
        }
      } catch (p) {
        st(t, t.return, p);
      }
      if (t === e) {
        Y = null;
        break;
      }
      var f = t.sibling;
      if (f !== null) {
        ((f.return = t.return), (Y = f));
        break;
      }
      Y = t.return;
    }
  }
  var Bd = Math.ceil,
    _o = Z.ReactCurrentDispatcher,
    ms = Z.ReactCurrentOwner,
    un = Z.ReactCurrentBatchConfig,
    Oe = 0,
    yt = null,
    ct = null,
    Mt = 0,
    Zt = 0,
    Yr = Yn(0),
    mt = 0,
    Dl = null,
    hr = 0,
    Io = 0,
    hs = 0,
    Fl = null,
    Ht = null,
    gs = 0,
    Qr = 1 / 0,
    An = null,
    Lo = !1,
    vs = null,
    Jn = null,
    Do = !1,
    er = null,
    Fo = 0,
    Al = 0,
    ys = null,
    Ao = -1,
    Oo = 0;
  function Dt() {
    return (Oe & 6) !== 0 ? w() : Ao !== -1 ? Ao : (Ao = w());
  }
  function tr(e) {
    return (e.mode & 1) === 0
      ? 1
      : (Oe & 2) !== 0 && Mt !== 0
        ? Mt & -Mt
        : bd.transition !== null
          ? (Oo === 0 && (Oo = Je()), Oo)
          : ((e = oe),
            e !== 0 ||
              ((e = window.event), (e = e === void 0 ? 16 : Us(e.type))),
            e);
  }
  function wn(e, t, n, r) {
    if (50 < Al) throw ((Al = 0), (ys = null), Error(d(185)));
    (Le(e, n, r),
      ((Oe & 2) === 0 || e !== yt) &&
        (e === yt && ((Oe & 2) === 0 && (Io |= n), mt === 4 && nr(e, Mt)),
        Wt(e, r),
        n === 1 &&
          Oe === 0 &&
          (t.mode & 1) === 0 &&
          ((Qr = w() + 500), po && Kn())));
  }
  function Wt(e, t) {
    var n = e.callbackNode;
    Qe(e, t);
    var r = Ie(e, e === yt ? Mt : 0);
    if (r === 0)
      (n !== null && sl(n), (e.callbackNode = null), (e.callbackPriority = 0));
    else if (((t = r & -r), e.callbackPriority !== t)) {
      if ((n != null && sl(n), t === 1))
        (e.tag === 0 ? Ed(Uu.bind(null, e)) : ba(Uu.bind(null, e)),
          Nd(function () {
            (Oe & 6) === 0 && Kn();
          }),
          (n = null));
      else {
        switch (at(r)) {
          case 1:
            n = A;
            break;
          case 4:
            n = se;
            break;
          case 16:
            n = H;
            break;
          case 536870912:
            n = Ee;
            break;
          default:
            n = H;
        }
        n = Zu(n, Wu.bind(null, e));
      }
      ((e.callbackPriority = t), (e.callbackNode = n));
    }
  }
  function Wu(e, t) {
    if (((Ao = -1), (Oo = 0), (Oe & 6) !== 0)) throw Error(d(327));
    var n = e.callbackNode;
    if (Kr() && e.callbackNode !== n) return null;
    var r = Ie(e, e === yt ? Mt : 0);
    if (r === 0) return null;
    if ((r & 30) !== 0 || (r & e.expiredLanes) !== 0 || t) t = $o(e, r);
    else {
      t = r;
      var l = Oe;
      Oe |= 2;
      var o = Bu();
      (yt !== e || Mt !== t) && ((An = null), (Qr = w() + 500), vr(e, t));
      do
        try {
          Qd();
          break;
        } catch (f) {
          Vu(e, f);
        }
      while (!0);
      (Di(),
        (_o.current = o),
        (Oe = l),
        ct !== null ? (t = 0) : ((yt = null), (Mt = 0), (t = mt)));
    }
    if (t !== 0) {
      if (
        (t === 2 && ((l = ft(e)), l !== 0 && ((r = l), (t = xs(e, l)))),
        t === 1)
      )
        throw ((n = Dl), vr(e, 0), nr(e, r), Wt(e, w()), n);
      if (t === 6) nr(e, r);
      else {
        if (
          ((l = e.current.alternate),
          (r & 30) === 0 &&
            !Xd(l) &&
            ((t = $o(e, r)),
            t === 2 && ((o = ft(e)), o !== 0 && ((r = o), (t = xs(e, o)))),
            t === 1))
        )
          throw ((n = Dl), vr(e, 0), nr(e, r), Wt(e, w()), n);
        switch (((e.finishedWork = l), (e.finishedLanes = r), t)) {
          case 0:
          case 1:
            throw Error(d(345));
          case 2:
            yr(e, Ht, An);
            break;
          case 3:
            if (
              (nr(e, r),
              (r & 130023424) === r && ((t = gs + 500 - w()), 10 < t))
            ) {
              if (Ie(e, 0) !== 0) break;
              if (((l = e.suspendedLanes), (l & r) !== r)) {
                (Dt(), (e.pingedLanes |= e.suspendedLanes & l));
                break;
              }
              e.timeoutHandle = Mi(yr.bind(null, e, Ht, An), t);
              break;
            }
            yr(e, Ht, An);
            break;
          case 4:
            if ((nr(e, r), (r & 4194240) === r)) break;
            for (t = e.eventTimes, l = -1; 0 < r;) {
              var i = 31 - Be(r);
              ((o = 1 << i), (i = t[i]), i > l && (l = i), (r &= ~o));
            }
            if (
              ((r = l),
              (r = w() - r),
              (r =
                (120 > r
                  ? 120
                  : 480 > r
                    ? 480
                    : 1080 > r
                      ? 1080
                      : 1920 > r
                        ? 1920
                        : 3e3 > r
                          ? 3e3
                          : 4320 > r
                            ? 4320
                            : 1960 * Bd(r / 1960)) - r),
              10 < r)
            ) {
              e.timeoutHandle = Mi(yr.bind(null, e, Ht, An), r);
              break;
            }
            yr(e, Ht, An);
            break;
          case 5:
            yr(e, Ht, An);
            break;
          default:
            throw Error(d(329));
        }
      }
    }
    return (Wt(e, w()), e.callbackNode === n ? Wu.bind(null, e) : null);
  }
  function xs(e, t) {
    var n = Fl;
    return (
      e.current.memoizedState.isDehydrated && (vr(e, t).flags |= 256),
      (e = $o(e, t)),
      e !== 2 && ((t = Ht), (Ht = n), t !== null && ws(t)),
      e
    );
  }
  function ws(e) {
    Ht === null ? (Ht = e) : Ht.push.apply(Ht, e);
  }
  function Xd(e) {
    for (var t = e; ;) {
      if (t.flags & 16384) {
        var n = t.updateQueue;
        if (n !== null && ((n = n.stores), n !== null))
          for (var r = 0; r < n.length; r++) {
            var l = n[r],
              o = l.getSnapshot;
            l = l.value;
            try {
              if (!hn(o(), l)) return !1;
            } catch {
              return !1;
            }
          }
      }
      if (((n = t.child), t.subtreeFlags & 16384 && n !== null))
        ((n.return = t), (t = n));
      else {
        if (t === e) break;
        for (; t.sibling === null;) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        ((t.sibling.return = t.return), (t = t.sibling));
      }
    }
    return !0;
  }
  function nr(e, t) {
    for (
      t &= ~hs,
        t &= ~Io,
        e.suspendedLanes |= t,
        e.pingedLanes &= ~t,
        e = e.expirationTimes;
      0 < t;
    ) {
      var n = 31 - Be(t),
        r = 1 << n;
      ((e[n] = -1), (t &= ~r));
    }
  }
  function Uu(e) {
    if ((Oe & 6) !== 0) throw Error(d(327));
    Kr();
    var t = Ie(e, 0);
    if ((t & 1) === 0) return (Wt(e, w()), null);
    var n = $o(e, t);
    if (e.tag !== 0 && n === 2) {
      var r = ft(e);
      r !== 0 && ((t = r), (n = xs(e, r)));
    }
    if (n === 1) throw ((n = Dl), vr(e, 0), nr(e, t), Wt(e, w()), n);
    if (n === 6) throw Error(d(345));
    return (
      (e.finishedWork = e.current.alternate),
      (e.finishedLanes = t),
      yr(e, Ht, An),
      Wt(e, w()),
      null
    );
  }
  function ks(e, t) {
    var n = Oe;
    Oe |= 1;
    try {
      return e(t);
    } finally {
      ((Oe = n), Oe === 0 && ((Qr = w() + 500), po && Kn()));
    }
  }
  function gr(e) {
    er !== null && er.tag === 0 && (Oe & 6) === 0 && Kr();
    var t = Oe;
    Oe |= 1;
    var n = un.transition,
      r = oe;
    try {
      if (((un.transition = null), (oe = 1), e)) return e();
    } finally {
      ((oe = r), (un.transition = n), (Oe = t), (Oe & 6) === 0 && Kn());
    }
  }
  function Ss() {
    ((Zt = Yr.current), tt(Yr));
  }
  function vr(e, t) {
    ((e.finishedWork = null), (e.finishedLanes = 0));
    var n = e.timeoutHandle;
    if ((n !== -1 && ((e.timeoutHandle = -1), Sd(n)), ct !== null))
      for (n = ct.return; n !== null;) {
        var r = n;
        switch ((zi(r), r.tag)) {
          case 1:
            ((r = r.type.childContextTypes), r != null && co());
            break;
          case 3:
            (Vr(), tt(At), tt(Tt), Vi());
            break;
          case 5:
            Wi(r);
            break;
          case 4:
            Vr();
            break;
          case 13:
            tt(ot);
            break;
          case 19:
            tt(ot);
            break;
          case 10:
            Fi(r.type._context);
            break;
          case 22:
          case 23:
            Ss();
        }
        n = n.return;
      }
    if (
      ((yt = e),
      (ct = e = rr(e.current, null)),
      (Mt = Zt = t),
      (mt = 0),
      (Dl = null),
      (hs = Io = hr = 0),
      (Ht = Fl = null),
      fr !== null)
    ) {
      for (t = 0; t < fr.length; t++)
        if (((n = fr[t]), (r = n.interleaved), r !== null)) {
          n.interleaved = null;
          var l = r.next,
            o = n.pending;
          if (o !== null) {
            var i = o.next;
            ((o.next = l), (r.next = i));
          }
          n.pending = r;
        }
      fr = null;
    }
    return e;
  }
  function Vu(e, t) {
    do {
      var n = ct;
      try {
        if ((Di(), (No.current = Eo), Co)) {
          for (var r = it.memoizedState; r !== null;) {
            var l = r.queue;
            (l !== null && (l.pending = null), (r = r.next));
          }
          Co = !1;
        }
        if (
          ((mr = 0),
          (vt = pt = it = null),
          (Pl = !1),
          (zl = 0),
          (ms.current = null),
          n === null || n.return === null)
        ) {
          ((mt = 1), (Dl = t), (ct = null));
          break;
        }
        e: {
          var o = e,
            i = n.return,
            f = n,
            p = t;
          if (
            ((t = Mt),
            (f.flags |= 32768),
            p !== null && typeof p == "object" && typeof p.then == "function")
          ) {
            var S = p,
              b = f,
              P = b.tag;
            if ((b.mode & 1) === 0 && (P === 0 || P === 11 || P === 15)) {
              var j = b.alternate;
              j
                ? ((b.updateQueue = j.updateQueue),
                  (b.memoizedState = j.memoizedState),
                  (b.lanes = j.lanes))
                : ((b.updateQueue = null), (b.memoizedState = null));
            }
            var U = hu(i);
            if (U !== null) {
              ((U.flags &= -257),
                gu(U, i, f, o, t),
                U.mode & 1 && mu(o, S, t),
                (t = U),
                (p = S));
              var Q = t.updateQueue;
              if (Q === null) {
                var G = new Set();
                (G.add(p), (t.updateQueue = G));
              } else Q.add(p);
              break e;
            } else {
              if ((t & 1) === 0) {
                (mu(o, S, t), Ns());
                break e;
              }
              p = Error(d(426));
            }
          } else if (nt && f.mode & 1) {
            var ut = hu(i);
            if (ut !== null) {
              ((ut.flags & 65536) === 0 && (ut.flags |= 256),
                gu(ut, i, f, o, t),
                Ii(Br(p, f)));
              break e;
            }
          }
          ((o = p = Br(p, f)),
            mt !== 4 && (mt = 2),
            Fl === null ? (Fl = [o]) : Fl.push(o),
            (o = i));
          do {
            switch (o.tag) {
              case 3:
                ((o.flags |= 65536), (t &= -t), (o.lanes |= t));
                var x = fu(o, p, t);
                Oa(o, x);
                break e;
              case 1:
                f = p;
                var m = o.type,
                  k = o.stateNode;
                if (
                  (o.flags & 128) === 0 &&
                  (typeof m.getDerivedStateFromError == "function" ||
                    (k !== null &&
                      typeof k.componentDidCatch == "function" &&
                      (Jn === null || !Jn.has(k))))
                ) {
                  ((o.flags |= 65536), (t &= -t), (o.lanes |= t));
                  var D = pu(o, f, t);
                  Oa(o, D);
                  break e;
                }
            }
            o = o.return;
          } while (o !== null);
        }
        Yu(n);
      } catch (J) {
        ((t = J), ct === n && n !== null && (ct = n = n.return));
        continue;
      }
      break;
    } while (!0);
  }
  function Bu() {
    var e = _o.current;
    return ((_o.current = Eo), e === null ? Eo : e);
  }
  function Ns() {
    ((mt === 0 || mt === 3 || mt === 2) && (mt = 4),
      yt === null ||
        ((hr & 268435455) === 0 && (Io & 268435455) === 0) ||
        nr(yt, Mt));
  }
  function $o(e, t) {
    var n = Oe;
    Oe |= 2;
    var r = Bu();
    (yt !== e || Mt !== t) && ((An = null), vr(e, t));
    do
      try {
        Yd();
        break;
      } catch (l) {
        Vu(e, l);
      }
    while (!0);
    if ((Di(), (Oe = n), (_o.current = r), ct !== null)) throw Error(d(261));
    return ((yt = null), (Mt = 0), mt);
  }
  function Yd() {
    for (; ct !== null;) Xu(ct);
  }
  function Qd() {
    for (; ct !== null && !Yl();) Xu(ct);
  }
  function Xu(e) {
    var t = Gu(e.alternate, e, Zt);
    ((e.memoizedProps = e.pendingProps),
      t === null ? Yu(e) : (ct = t),
      (ms.current = null));
  }
  function Yu(e) {
    var t = e;
    do {
      var n = t.alternate;
      if (((e = t.return), (t.flags & 32768) === 0)) {
        if (((n = $d(n, t, Zt)), n !== null)) {
          ct = n;
          return;
        }
      } else {
        if (((n = Hd(n, t)), n !== null)) {
          ((n.flags &= 32767), (ct = n));
          return;
        }
        if (e !== null)
          ((e.flags |= 32768), (e.subtreeFlags = 0), (e.deletions = null));
        else {
          ((mt = 6), (ct = null));
          return;
        }
      }
      if (((t = t.sibling), t !== null)) {
        ct = t;
        return;
      }
      ct = t = e;
    } while (t !== null);
    mt === 0 && (mt = 5);
  }
  function yr(e, t, n) {
    var r = oe,
      l = un.transition;
    try {
      ((un.transition = null), (oe = 1), Kd(e, t, n, r));
    } finally {
      ((un.transition = l), (oe = r));
    }
    return null;
  }
  function Kd(e, t, n, r) {
    do Kr();
    while (er !== null);
    if ((Oe & 6) !== 0) throw Error(d(327));
    n = e.finishedWork;
    var l = e.finishedLanes;
    if (n === null) return null;
    if (((e.finishedWork = null), (e.finishedLanes = 0), n === e.current))
      throw Error(d(177));
    ((e.callbackNode = null), (e.callbackPriority = 0));
    var o = n.lanes | n.childLanes;
    if (
      (nn(e, o),
      e === yt && ((ct = yt = null), (Mt = 0)),
      ((n.subtreeFlags & 2064) === 0 && (n.flags & 2064) === 0) ||
        Do ||
        ((Do = !0),
        Zu(H, function () {
          return (Kr(), null);
        })),
      (o = (n.flags & 15990) !== 0),
      (n.subtreeFlags & 15990) !== 0 || o)
    ) {
      ((o = un.transition), (un.transition = null));
      var i = oe;
      oe = 1;
      var f = Oe;
      ((Oe |= 4),
        (ms.current = null),
        Ud(e, n),
        Fu(n, e),
        hd(Ni),
        (Gl = !!Si),
        (Ni = Si = null),
        (e.current = n),
        Vd(n),
        Ql(),
        (Oe = f),
        (oe = i),
        (un.transition = o));
    } else e.current = n;
    if (
      (Do && ((Do = !1), (er = e), (Fo = l)),
      (o = e.pendingLanes),
      o === 0 && (Jn = null),
      Se(n.stateNode),
      Wt(e, w()),
      t !== null)
    )
      for (r = e.onRecoverableError, n = 0; n < t.length; n++)
        ((l = t[n]), r(l.value, { componentStack: l.stack, digest: l.digest }));
    if (Lo) throw ((Lo = !1), (e = vs), (vs = null), e);
    return (
      (Fo & 1) !== 0 && e.tag !== 0 && Kr(),
      (o = e.pendingLanes),
      (o & 1) !== 0 ? (e === ys ? Al++ : ((Al = 0), (ys = e))) : (Al = 0),
      Kn(),
      null
    );
  }
  function Kr() {
    if (er !== null) {
      var e = at(Fo),
        t = un.transition,
        n = oe;
      try {
        if (((un.transition = null), (oe = 16 > e ? 16 : e), er === null))
          var r = !1;
        else {
          if (((e = er), (er = null), (Fo = 0), (Oe & 6) !== 0))
            throw Error(d(331));
          var l = Oe;
          for (Oe |= 4, Y = e.current; Y !== null;) {
            var o = Y,
              i = o.child;
            if ((Y.flags & 16) !== 0) {
              var f = o.deletions;
              if (f !== null) {
                for (var p = 0; p < f.length; p++) {
                  var S = f[p];
                  for (Y = S; Y !== null;) {
                    var b = Y;
                    switch (b.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Ll(8, b, o);
                    }
                    var P = b.child;
                    if (P !== null) ((P.return = b), (Y = P));
                    else
                      for (; Y !== null;) {
                        b = Y;
                        var j = b.sibling,
                          U = b.return;
                        if ((Ru(b), b === S)) {
                          Y = null;
                          break;
                        }
                        if (j !== null) {
                          ((j.return = U), (Y = j));
                          break;
                        }
                        Y = U;
                      }
                  }
                }
                var Q = o.alternate;
                if (Q !== null) {
                  var G = Q.child;
                  if (G !== null) {
                    Q.child = null;
                    do {
                      var ut = G.sibling;
                      ((G.sibling = null), (G = ut));
                    } while (G !== null);
                  }
                }
                Y = o;
              }
            }
            if ((o.subtreeFlags & 2064) !== 0 && i !== null)
              ((i.return = o), (Y = i));
            else
              e: for (; Y !== null;) {
                if (((o = Y), (o.flags & 2048) !== 0))
                  switch (o.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Ll(9, o, o.return);
                  }
                var x = o.sibling;
                if (x !== null) {
                  ((x.return = o.return), (Y = x));
                  break e;
                }
                Y = o.return;
              }
          }
          var m = e.current;
          for (Y = m; Y !== null;) {
            i = Y;
            var k = i.child;
            if ((i.subtreeFlags & 2064) !== 0 && k !== null)
              ((k.return = i), (Y = k));
            else
              e: for (i = m; Y !== null;) {
                if (((f = Y), (f.flags & 2048) !== 0))
                  try {
                    switch (f.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Ro(9, f);
                    }
                  } catch (J) {
                    st(f, f.return, J);
                  }
                if (f === i) {
                  Y = null;
                  break e;
                }
                var D = f.sibling;
                if (D !== null) {
                  ((D.return = f.return), (Y = D));
                  break e;
                }
                Y = f.return;
              }
          }
          if (
            ((Oe = l),
            Kn(),
            _e && typeof _e.onPostCommitFiberRoot == "function")
          )
            try {
              _e.onPostCommitFiberRoot(ke, e);
            } catch {}
          r = !0;
        }
        return r;
      } finally {
        ((oe = n), (un.transition = t));
      }
    }
    return !1;
  }
  function Qu(e, t, n) {
    ((t = Br(n, t)),
      (t = fu(e, t, 1)),
      (e = Zn(e, t, 1)),
      (t = Dt()),
      e !== null && (Le(e, 1, t), Wt(e, t)));
  }
  function st(e, t, n) {
    if (e.tag === 3) Qu(e, e, n);
    else
      for (; t !== null;) {
        if (t.tag === 3) {
          Qu(t, e, n);
          break;
        } else if (t.tag === 1) {
          var r = t.stateNode;
          if (
            typeof t.type.getDerivedStateFromError == "function" ||
            (typeof r.componentDidCatch == "function" &&
              (Jn === null || !Jn.has(r)))
          ) {
            ((e = Br(n, e)),
              (e = pu(t, e, 1)),
              (t = Zn(t, e, 1)),
              (e = Dt()),
              t !== null && (Le(t, 1, e), Wt(t, e)));
            break;
          }
        }
        t = t.return;
      }
  }
  function Gd(e, t, n) {
    var r = e.pingCache;
    (r !== null && r.delete(t),
      (t = Dt()),
      (e.pingedLanes |= e.suspendedLanes & n),
      yt === e &&
        (Mt & n) === n &&
        (mt === 4 || (mt === 3 && (Mt & 130023424) === Mt && 500 > w() - gs)
          ? vr(e, 0)
          : (hs |= n)),
      Wt(e, t));
  }
  function Ku(e, t) {
    t === 0 &&
      ((e.mode & 1) === 0
        ? (t = 1)
        : ((t = Ge), (Ge <<= 1), (Ge & 130023424) === 0 && (Ge = 4194304)));
    var n = Dt();
    ((e = Ln(e, t)), e !== null && (Le(e, t, n), Wt(e, n)));
  }
  function Zd(e) {
    var t = e.memoizedState,
      n = 0;
    (t !== null && (n = t.retryLane), Ku(e, n));
  }
  function qd(e, t) {
    var n = 0;
    switch (e.tag) {
      case 13:
        var r = e.stateNode,
          l = e.memoizedState;
        l !== null && (n = l.retryLane);
        break;
      case 19:
        r = e.stateNode;
        break;
      default:
        throw Error(d(314));
    }
    (r !== null && r.delete(t), Ku(e, n));
  }
  var Gu;
  Gu = function (e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps || At.current) $t = !0;
      else {
        if ((e.lanes & n) === 0 && (t.flags & 128) === 0)
          return (($t = !1), Od(e, t, n));
        $t = (e.flags & 131072) !== 0;
      }
    else (($t = !1), nt && (t.flags & 1048576) !== 0 && Ta(t, ho, t.index));
    switch (((t.lanes = 0), t.tag)) {
      case 2:
        var r = t.type;
        (Po(e, t), (e = t.pendingProps));
        var l = Fr(t, Tt.current);
        (Ur(t, n), (l = Yi(null, t, r, e, l, n)));
        var o = Qi();
        return (
          (t.flags |= 1),
          typeof l == "object" &&
          l !== null &&
          typeof l.render == "function" &&
          l.$$typeof === void 0
            ? ((t.tag = 1),
              (t.memoizedState = null),
              (t.updateQueue = null),
              Ot(r) ? ((o = !0), fo(t)) : (o = !1),
              (t.memoizedState =
                l.state !== null && l.state !== void 0 ? l.state : null),
              $i(t),
              (l.updater = bo),
              (t.stateNode = l),
              (l._reactInternals = t),
              es(t, r, e, n),
              (t = ls(null, t, r, !0, o, n)))
            : ((t.tag = 0), nt && o && Pi(t), Lt(null, t, l, n), (t = t.child)),
          t
        );
      case 16:
        r = t.elementType;
        e: {
          switch (
            (Po(e, t),
            (e = t.pendingProps),
            (l = r._init),
            (r = l(r._payload)),
            (t.type = r),
            (l = t.tag = ef(r)),
            (e = vn(r, e)),
            l)
          ) {
            case 0:
              t = rs(null, t, r, e, n);
              break e;
            case 1:
              t = Su(null, t, r, e, n);
              break e;
            case 11:
              t = vu(null, t, r, e, n);
              break e;
            case 14:
              t = yu(null, t, r, vn(r.type, e), n);
              break e;
          }
          throw Error(d(306, r, ""));
        }
        return t;
      case 0:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : vn(r, l)),
          rs(e, t, r, l, n)
        );
      case 1:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : vn(r, l)),
          Su(e, t, r, l, n)
        );
      case 3:
        e: {
          if ((Nu(t), e === null)) throw Error(d(387));
          ((r = t.pendingProps),
            (o = t.memoizedState),
            (l = o.element),
            Aa(e, t),
            ko(t, r, null, n));
          var i = t.memoizedState;
          if (((r = i.element), o.isDehydrated))
            if (
              ((o = {
                element: r,
                isDehydrated: !1,
                cache: i.cache,
                pendingSuspenseBoundaries: i.pendingSuspenseBoundaries,
                transitions: i.transitions,
              }),
              (t.updateQueue.baseState = o),
              (t.memoizedState = o),
              t.flags & 256)
            ) {
              ((l = Br(Error(d(423)), t)), (t = Cu(e, t, r, n, l)));
              break e;
            } else if (r !== l) {
              ((l = Br(Error(d(424)), t)), (t = Cu(e, t, r, n, l)));
              break e;
            } else
              for (
                Gt = Xn(t.stateNode.containerInfo.firstChild),
                  Kt = t,
                  nt = !0,
                  gn = null,
                  n = Da(t, null, r, n),
                  t.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 4096), (n = n.sibling));
          else {
            if (($r(), r === l)) {
              t = Fn(e, t, n);
              break e;
            }
            Lt(e, t, r, n);
          }
          t = t.child;
        }
        return t;
      case 5:
        return (
          Ha(t),
          e === null && _i(t),
          (r = t.type),
          (l = t.pendingProps),
          (o = e !== null ? e.memoizedProps : null),
          (i = l.children),
          Ci(r, l) ? (i = null) : o !== null && Ci(r, o) && (t.flags |= 32),
          ku(e, t),
          Lt(e, t, i, n),
          t.child
        );
      case 6:
        return (e === null && _i(t), null);
      case 13:
        return Mu(e, t, n);
      case 4:
        return (
          Hi(t, t.stateNode.containerInfo),
          (r = t.pendingProps),
          e === null ? (t.child = Hr(t, null, r, n)) : Lt(e, t, r, n),
          t.child
        );
      case 11:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : vn(r, l)),
          vu(e, t, r, l, n)
        );
      case 7:
        return (Lt(e, t, t.pendingProps, n), t.child);
      case 8:
        return (Lt(e, t, t.pendingProps.children, n), t.child);
      case 12:
        return (Lt(e, t, t.pendingProps.children, n), t.child);
      case 10:
        e: {
          if (
            ((r = t.type._context),
            (l = t.pendingProps),
            (o = t.memoizedProps),
            (i = l.value),
            Ze(yo, r._currentValue),
            (r._currentValue = i),
            o !== null)
          )
            if (hn(o.value, i)) {
              if (o.children === l.children && !At.current) {
                t = Fn(e, t, n);
                break e;
              }
            } else
              for (o = t.child, o !== null && (o.return = t); o !== null;) {
                var f = o.dependencies;
                if (f !== null) {
                  i = o.child;
                  for (var p = f.firstContext; p !== null;) {
                    if (p.context === r) {
                      if (o.tag === 1) {
                        ((p = Dn(-1, n & -n)), (p.tag = 2));
                        var S = o.updateQueue;
                        if (S !== null) {
                          S = S.shared;
                          var b = S.pending;
                          (b === null
                            ? (p.next = p)
                            : ((p.next = b.next), (b.next = p)),
                            (S.pending = p));
                        }
                      }
                      ((o.lanes |= n),
                        (p = o.alternate),
                        p !== null && (p.lanes |= n),
                        Ai(o.return, n, t),
                        (f.lanes |= n));
                      break;
                    }
                    p = p.next;
                  }
                } else if (o.tag === 10) i = o.type === t.type ? null : o.child;
                else if (o.tag === 18) {
                  if (((i = o.return), i === null)) throw Error(d(341));
                  ((i.lanes |= n),
                    (f = i.alternate),
                    f !== null && (f.lanes |= n),
                    Ai(i, n, t),
                    (i = o.sibling));
                } else i = o.child;
                if (i !== null) i.return = o;
                else
                  for (i = o; i !== null;) {
                    if (i === t) {
                      i = null;
                      break;
                    }
                    if (((o = i.sibling), o !== null)) {
                      ((o.return = i.return), (i = o));
                      break;
                    }
                    i = i.return;
                  }
                o = i;
              }
          (Lt(e, t, l.children, n), (t = t.child));
        }
        return t;
      case 9:
        return (
          (l = t.type),
          (r = t.pendingProps.children),
          Ur(t, n),
          (l = sn(l)),
          (r = r(l)),
          (t.flags |= 1),
          Lt(e, t, r, n),
          t.child
        );
      case 14:
        return (
          (r = t.type),
          (l = vn(r, t.pendingProps)),
          (l = vn(r.type, l)),
          yu(e, t, r, l, n)
        );
      case 15:
        return xu(e, t, t.type, t.pendingProps, n);
      case 17:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : vn(r, l)),
          Po(e, t),
          (t.tag = 1),
          Ot(r) ? ((e = !0), fo(t)) : (e = !1),
          Ur(t, n),
          cu(t, r, l),
          es(t, r, l, n),
          ls(null, t, r, !0, e, n)
        );
      case 19:
        return Eu(e, t, n);
      case 22:
        return wu(e, t, n);
    }
    throw Error(d(156, t.tag));
  };
  function Zu(e, t) {
    return il(e, t);
  }
  function Jd(e, t, n, r) {
    ((this.tag = e),
      (this.key = n),
      (this.sibling =
        this.child =
        this.return =
        this.stateNode =
        this.type =
        this.elementType =
          null),
      (this.index = 0),
      (this.ref = null),
      (this.pendingProps = t),
      (this.dependencies =
        this.memoizedState =
        this.updateQueue =
        this.memoizedProps =
          null),
      (this.mode = r),
      (this.subtreeFlags = this.flags = 0),
      (this.deletions = null),
      (this.childLanes = this.lanes = 0),
      (this.alternate = null));
  }
  function cn(e, t, n, r) {
    return new Jd(e, t, n, r);
  }
  function Cs(e) {
    return ((e = e.prototype), !(!e || !e.isReactComponent));
  }
  function ef(e) {
    if (typeof e == "function") return Cs(e) ? 1 : 0;
    if (e != null) {
      if (((e = e.$$typeof), e === ze)) return 11;
      if (e === rt) return 14;
    }
    return 2;
  }
  function rr(e, t) {
    var n = e.alternate;
    return (
      n === null
        ? ((n = cn(e.tag, t, e.key, e.mode)),
          (n.elementType = e.elementType),
          (n.type = e.type),
          (n.stateNode = e.stateNode),
          (n.alternate = e),
          (e.alternate = n))
        : ((n.pendingProps = t),
          (n.type = e.type),
          (n.flags = 0),
          (n.subtreeFlags = 0),
          (n.deletions = null)),
      (n.flags = e.flags & 14680064),
      (n.childLanes = e.childLanes),
      (n.lanes = e.lanes),
      (n.child = e.child),
      (n.memoizedProps = e.memoizedProps),
      (n.memoizedState = e.memoizedState),
      (n.updateQueue = e.updateQueue),
      (t = e.dependencies),
      (n.dependencies =
        t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }),
      (n.sibling = e.sibling),
      (n.index = e.index),
      (n.ref = e.ref),
      n
    );
  }
  function Ho(e, t, n, r, l, o) {
    var i = 2;
    if (((r = e), typeof e == "function")) Cs(e) && (i = 1);
    else if (typeof e == "string") i = 5;
    else
      e: switch (e) {
        case Pe:
          return xr(n.children, l, o, t);
        case le:
          ((i = 8), (l |= 8));
          break;
        case De:
          return (
            (e = cn(12, n, t, l | 2)),
            (e.elementType = De),
            (e.lanes = o),
            e
          );
        case ve:
          return (
            (e = cn(13, n, t, l)),
            (e.elementType = ve),
            (e.lanes = o),
            e
          );
        case $e:
          return (
            (e = cn(19, n, t, l)),
            (e.elementType = $e),
            (e.lanes = o),
            e
          );
        case ne:
          return Wo(n, l, o, t);
        default:
          if (typeof e == "object" && e !== null)
            switch (e.$$typeof) {
              case de:
                i = 10;
                break e;
              case ge:
                i = 9;
                break e;
              case ze:
                i = 11;
                break e;
              case rt:
                i = 14;
                break e;
              case _:
                ((i = 16), (r = null));
                break e;
            }
          throw Error(d(130, e == null ? e : typeof e, ""));
      }
    return (
      (t = cn(i, n, t, l)),
      (t.elementType = e),
      (t.type = r),
      (t.lanes = o),
      t
    );
  }
  function xr(e, t, n, r) {
    return ((e = cn(7, e, r, t)), (e.lanes = n), e);
  }
  function Wo(e, t, n, r) {
    return (
      (e = cn(22, e, r, t)),
      (e.elementType = ne),
      (e.lanes = n),
      (e.stateNode = { isHidden: !1 }),
      e
    );
  }
  function Ms(e, t, n) {
    return ((e = cn(6, e, null, t)), (e.lanes = n), e);
  }
  function js(e, t, n) {
    return (
      (t = cn(4, e.children !== null ? e.children : [], e.key, t)),
      (t.lanes = n),
      (t.stateNode = {
        containerInfo: e.containerInfo,
        pendingChildren: null,
        implementation: e.implementation,
      }),
      t
    );
  }
  function tf(e, t, n, r, l) {
    ((this.tag = t),
      (this.containerInfo = e),
      (this.finishedWork =
        this.pingCache =
        this.current =
        this.pendingChildren =
          null),
      (this.timeoutHandle = -1),
      (this.callbackNode = this.pendingContext = this.context = null),
      (this.callbackPriority = 0),
      (this.eventTimes = xe(0)),
      (this.expirationTimes = xe(-1)),
      (this.entangledLanes =
        this.finishedLanes =
        this.mutableReadLanes =
        this.expiredLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = xe(0)),
      (this.identifierPrefix = r),
      (this.onRecoverableError = l),
      (this.mutableSourceEagerHydrationData = null));
  }
  function Es(e, t, n, r, l, o, i, f, p) {
    return (
      (e = new tf(e, t, n, f, p)),
      t === 1 ? ((t = 1), o === !0 && (t |= 8)) : (t = 0),
      (o = cn(3, null, null, t)),
      (e.current = o),
      (o.stateNode = e),
      (o.memoizedState = {
        element: r,
        isDehydrated: n,
        cache: null,
        transitions: null,
        pendingSuspenseBoundaries: null,
      }),
      $i(o),
      e
    );
  }
  function nf(e, t, n) {
    var r =
      3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: Ue,
      key: r == null ? null : "" + r,
      children: e,
      containerInfo: t,
      implementation: n,
    };
  }
  function qu(e) {
    if (!e) return Qn;
    e = e._reactInternals;
    e: {
      if (pn(e) !== e || e.tag !== 1) throw Error(d(170));
      var t = e;
      do {
        switch (t.tag) {
          case 3:
            t = t.stateNode.context;
            break e;
          case 1:
            if (Ot(t.type)) {
              t = t.stateNode.__reactInternalMemoizedMergedChildContext;
              break e;
            }
        }
        t = t.return;
      } while (t !== null);
      throw Error(d(171));
    }
    if (e.tag === 1) {
      var n = e.type;
      if (Ot(n)) return ja(e, n, t);
    }
    return t;
  }
  function Ju(e, t, n, r, l, o, i, f, p) {
    return (
      (e = Es(n, r, !0, e, l, o, i, f, p)),
      (e.context = qu(null)),
      (n = e.current),
      (r = Dt()),
      (l = tr(n)),
      (o = Dn(r, l)),
      (o.callback = t ?? null),
      Zn(n, o, l),
      (e.current.lanes = l),
      Le(e, l, r),
      Wt(e, r),
      e
    );
  }
  function Uo(e, t, n, r) {
    var l = t.current,
      o = Dt(),
      i = tr(l);
    return (
      (n = qu(n)),
      t.context === null ? (t.context = n) : (t.pendingContext = n),
      (t = Dn(o, i)),
      (t.payload = { element: e }),
      (r = r === void 0 ? null : r),
      r !== null && (t.callback = r),
      (e = Zn(l, t, i)),
      e !== null && (wn(e, l, i, o), wo(e, l, i)),
      i
    );
  }
  function Vo(e) {
    if (((e = e.current), !e.child)) return null;
    switch (e.child.tag) {
      case 5:
        return e.child.stateNode;
      default:
        return e.child.stateNode;
    }
  }
  function ec(e, t) {
    if (((e = e.memoizedState), e !== null && e.dehydrated !== null)) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function bs(e, t) {
    (ec(e, t), (e = e.alternate) && ec(e, t));
  }
  function rf() {
    return null;
  }
  var tc =
    typeof reportError == "function"
      ? reportError
      : function (e) {
          console.error(e);
        };
  function Ts(e) {
    this._internalRoot = e;
  }
  ((Bo.prototype.render = Ts.prototype.render =
    function (e) {
      var t = this._internalRoot;
      if (t === null) throw Error(d(409));
      Uo(e, t, null, null);
    }),
    (Bo.prototype.unmount = Ts.prototype.unmount =
      function () {
        var e = this._internalRoot;
        if (e !== null) {
          this._internalRoot = null;
          var t = e.containerInfo;
          (gr(function () {
            Uo(null, e, null, null);
          }),
            (t[zn] = null));
        }
      }));
  function Bo(e) {
    this._internalRoot = e;
  }
  Bo.prototype.unstable_scheduleHydration = function (e) {
    if (e) {
      var t = ul();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < rn.length && t !== 0 && t < rn[n].priority; n++);
      (rn.splice(n, 0, e), n === 0 && Kl(e));
    }
  };
  function Ps(e) {
    return !(!e || (e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11));
  }
  function Xo(e) {
    return !(
      !e ||
      (e.nodeType !== 1 &&
        e.nodeType !== 9 &&
        e.nodeType !== 11 &&
        (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "))
    );
  }
  function nc() {}
  function lf(e, t, n, r, l) {
    if (l) {
      if (typeof r == "function") {
        var o = r;
        r = function () {
          var S = Vo(i);
          o.call(S);
        };
      }
      var i = Ju(t, r, e, 0, null, !1, !1, "", nc);
      return (
        (e._reactRootContainer = i),
        (e[zn] = i.current),
        Sl(e.nodeType === 8 ? e.parentNode : e),
        gr(),
        i
      );
    }
    for (; (l = e.lastChild);) e.removeChild(l);
    if (typeof r == "function") {
      var f = r;
      r = function () {
        var S = Vo(p);
        f.call(S);
      };
    }
    var p = Es(e, 0, !1, null, null, !1, !1, "", nc);
    return (
      (e._reactRootContainer = p),
      (e[zn] = p.current),
      Sl(e.nodeType === 8 ? e.parentNode : e),
      gr(function () {
        Uo(t, p, n, r);
      }),
      p
    );
  }
  function Yo(e, t, n, r, l) {
    var o = n._reactRootContainer;
    if (o) {
      var i = o;
      if (typeof l == "function") {
        var f = l;
        l = function () {
          var p = Vo(i);
          f.call(p);
        };
      }
      Uo(t, i, e, l);
    } else i = lf(n, t, e, l, r);
    return Vo(i);
  }
  ((It = function (e) {
    switch (e.tag) {
      case 3:
        var t = e.stateNode;
        if (t.current.memoizedState.isDehydrated) {
          var n = me(t.pendingLanes);
          n !== 0 &&
            (Ft(t, n | 1),
            Wt(t, w()),
            (Oe & 6) === 0 && ((Qr = w() + 500), Kn()));
        }
        break;
      case 13:
        (gr(function () {
          var r = Ln(e, 1);
          if (r !== null) {
            var l = Dt();
            wn(r, e, 1, l);
          }
        }),
          bs(e, 1));
    }
  }),
    (Cr = function (e) {
      if (e.tag === 13) {
        var t = Ln(e, 134217728);
        if (t !== null) {
          var n = Dt();
          wn(t, e, 134217728, n);
        }
        bs(e, 134217728);
      }
    }),
    (al = function (e) {
      if (e.tag === 13) {
        var t = tr(e),
          n = Ln(e, t);
        if (n !== null) {
          var r = Dt();
          wn(n, e, t, r);
        }
        bs(e, t);
      }
    }),
    (ul = function () {
      return oe;
    }),
    (cl = function (e, t) {
      var n = oe;
      try {
        return ((oe = e), t());
      } finally {
        oe = n;
      }
    }),
    (Wn = function (e, t, n) {
      switch (t) {
        case "input":
          if ((Re(e, n), (t = n.name), n.type === "radio" && t != null)) {
            for (n = e; n.parentNode;) n = n.parentNode;
            for (
              n = n.querySelectorAll(
                "input[name=" + JSON.stringify("" + t) + '][type="radio"]',
              ),
                t = 0;
              t < n.length;
              t++
            ) {
              var r = n[t];
              if (r !== e && r.form === e.form) {
                var l = uo(r);
                if (!l) throw Error(d(90));
                (qe(r), Re(r, l));
              }
            }
          }
          break;
        case "textarea":
          Sn(e, n);
          break;
        case "select":
          ((t = n.value), t != null && Et(e, !!n.multiple, t, !1));
      }
    }),
    (Jr = ks),
    (Vl = gr));
  var of = { usingClientEntryPoint: !1, Events: [Ml, Lr, uo, Wl, Ul, ks] },
    Ol = {
      findFiberByHostInstance: ar,
      bundleType: 0,
      version: "18.3.1",
      rendererPackageName: "react-dom",
    },
    sf = {
      bundleType: Ol.bundleType,
      version: Ol.version,
      rendererPackageName: Ol.rendererPackageName,
      rendererConfig: Ol.rendererConfig,
      overrideHookState: null,
      overrideHookStateDeletePath: null,
      overrideHookStateRenamePath: null,
      overrideProps: null,
      overridePropsDeletePath: null,
      overridePropsRenamePath: null,
      setErrorHandler: null,
      setSuspenseHandler: null,
      scheduleUpdate: null,
      currentDispatcherRef: Z.ReactCurrentDispatcher,
      findHostInstanceByFiber: function (e) {
        return ((e = ll(e)), e === null ? null : e.stateNode);
      },
      findFiberByHostInstance: Ol.findFiberByHostInstance || rf,
      findHostInstancesForRefresh: null,
      scheduleRefresh: null,
      scheduleRoot: null,
      setRefreshHandler: null,
      getCurrentFiber: null,
      reconcilerVersion: "18.3.1-next-f1338f8080-20240426",
    };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Qo = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Qo.isDisabled && Qo.supportsFiber)
      try {
        ((ke = Qo.inject(sf)), (_e = Qo));
      } catch {}
  }
  return (
    (Ut.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = of),
    (Ut.createPortal = function (e, t) {
      var n =
        2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!Ps(t)) throw Error(d(200));
      return nf(e, t, null, n);
    }),
    (Ut.createRoot = function (e, t) {
      if (!Ps(e)) throw Error(d(299));
      var n = !1,
        r = "",
        l = tc;
      return (
        t != null &&
          (t.unstable_strictMode === !0 && (n = !0),
          t.identifierPrefix !== void 0 && (r = t.identifierPrefix),
          t.onRecoverableError !== void 0 && (l = t.onRecoverableError)),
        (t = Es(e, 1, !1, null, null, n, !1, r, l)),
        (e[zn] = t.current),
        Sl(e.nodeType === 8 ? e.parentNode : e),
        new Ts(t)
      );
    }),
    (Ut.findDOMNode = function (e) {
      if (e == null) return null;
      if (e.nodeType === 1) return e;
      var t = e._reactInternals;
      if (t === void 0)
        throw typeof e.render == "function"
          ? Error(d(188))
          : ((e = Object.keys(e).join(",")), Error(d(268, e)));
      return ((e = ll(t)), (e = e === null ? null : e.stateNode), e);
    }),
    (Ut.flushSync = function (e) {
      return gr(e);
    }),
    (Ut.hydrate = function (e, t, n) {
      if (!Xo(t)) throw Error(d(200));
      return Yo(null, e, t, !0, n);
    }),
    (Ut.hydrateRoot = function (e, t, n) {
      if (!Ps(e)) throw Error(d(405));
      var r = (n != null && n.hydratedSources) || null,
        l = !1,
        o = "",
        i = tc;
      if (
        (n != null &&
          (n.unstable_strictMode === !0 && (l = !0),
          n.identifierPrefix !== void 0 && (o = n.identifierPrefix),
          n.onRecoverableError !== void 0 && (i = n.onRecoverableError)),
        (t = Ju(t, null, e, 1, n ?? null, l, !1, o, i)),
        (e[zn] = t.current),
        Sl(e),
        r)
      )
        for (e = 0; e < r.length; e++)
          ((n = r[e]),
            (l = n._getVersion),
            (l = l(n._source)),
            t.mutableSourceEagerHydrationData == null
              ? (t.mutableSourceEagerHydrationData = [n, l])
              : t.mutableSourceEagerHydrationData.push(n, l));
      return new Bo(t);
    }),
    (Ut.render = function (e, t, n) {
      if (!Xo(t)) throw Error(d(200));
      return Yo(null, e, t, !1, n);
    }),
    (Ut.unmountComponentAtNode = function (e) {
      if (!Xo(e)) throw Error(d(40));
      return e._reactRootContainer
        ? (gr(function () {
            Yo(null, null, e, !1, function () {
              ((e._reactRootContainer = null), (e[zn] = null));
            });
          }),
          !0)
        : !1;
    }),
    (Ut.unstable_batchedUpdates = ks),
    (Ut.unstable_renderSubtreeIntoContainer = function (e, t, n, r) {
      if (!Xo(n)) throw Error(d(200));
      if (e == null || e._reactInternals === void 0) throw Error(d(38));
      return Yo(e, t, n, !1, r);
    }),
    (Ut.version = "18.3.1-next-f1338f8080-20240426"),
    Ut
  );
}
var cc;
function hf() {
  if (cc) return _s.exports;
  cc = 1;
  function u() {
    if (!(
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"
    ))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(u);
      } catch (a) {
        console.error(a);
      }
  }
  return (u(), (_s.exports = mf()), _s.exports);
}
var dc;
function gf() {
  if (dc) return Ko;
  dc = 1;
  var u = hf();
  return ((Ko.createRoot = u.createRoot), (Ko.hydrateRoot = u.hydrateRoot), Ko);
}
var vf = gf();
const yf = kc(vf);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const xf = (u) => u.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
  Sc = (...u) =>
    u
      .filter((a, d, N) => !!a && a.trim() !== "" && N.indexOf(a) === d)
      .join(" ")
      .trim();
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var wf = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const kf = Zr.forwardRef(
  (
    {
      color: u = "currentColor",
      size: a = 24,
      strokeWidth: d = 2,
      absoluteStrokeWidth: N,
      className: v = "",
      children: h,
      iconNode: I,
      ...$
    },
    g,
  ) =>
    Zr.createElement(
      "svg",
      {
        ref: g,
        ...wf,
        width: a,
        height: a,
        stroke: u,
        strokeWidth: N ? (Number(d) * 24) / Number(a) : d,
        className: Sc("lucide", v),
        ...$,
      },
      [
        ...I.map(([F, T]) => Zr.createElement(F, T)),
        ...(Array.isArray(h) ? h : [h]),
      ],
    ),
);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Me = (u, a) => {
  const d = Zr.forwardRef(({ className: N, ...v }, h) =>
    Zr.createElement(kf, {
      ref: h,
      iconNode: a,
      className: Sc(`lucide-${xf(u)}`, N),
      ...v,
    }),
  );
  return ((d.displayName = `${u}`), d);
};
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Sf = Me("Activity", [
  [
    "path",
    {
      d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
      key: "169zse",
    },
  ],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Nc = Me("AppWindow", [
  [
    "rect",
    { x: "2", y: "4", width: "20", height: "16", rx: "2", key: "izxlao" },
  ],
  ["path", { d: "M10 4v4", key: "pp8u80" }],
  ["path", { d: "M2 8h20", key: "d11cs7" }],
  ["path", { d: "M6 4v4", key: "1svtjw" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Cc = Me("Camera", [
  [
    "path",
    {
      d: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",
      key: "1tc9qg",
    },
  ],
  ["circle", { cx: "12", cy: "13", r: "3", key: "1vg3eu" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Mc = Me("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Nf = Me("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Cf = Me("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Mf = Me("CircleDot", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jc = Me("Crosshair", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["line", { x1: "22", x2: "18", y1: "12", y2: "12", key: "l9bcsi" }],
  ["line", { x1: "6", x2: "2", y1: "12", y2: "12", key: "13hhkx" }],
  ["line", { x1: "12", x2: "12", y1: "6", y2: "2", key: "10w3f3" }],
  ["line", { x1: "12", x2: "12", y1: "22", y2: "18", key: "15g9kq" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jf = Me("Download", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
  ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ec = Me("Gauge", [
  ["path", { d: "m12 14 4-4", key: "9kzdfg" }],
  ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0", key: "19p75a" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ef = Me("LoaderCircle", [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const bf = Me("Maximize2", [
  ["polyline", { points: "15 3 21 3 21 9", key: "mznyad" }],
  ["polyline", { points: "9 21 3 21 3 15", key: "1avn1i" }],
  ["line", { x1: "21", x2: "14", y1: "3", y2: "10", key: "ota7mn" }],
  ["line", { x1: "3", x2: "10", y1: "21", y2: "14", key: "1atl0r" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Tf = Me("MicOff", [
  ["line", { x1: "2", x2: "22", y1: "2", y2: "22", key: "a6p6uj" }],
  ["path", { d: "M18.89 13.23A7.12 7.12 0 0 0 19 12v-2", key: "80xlxr" }],
  ["path", { d: "M5 10v2a7 7 0 0 0 12 5", key: "p2k8kg" }],
  ["path", { d: "M15 9.34V5a3 3 0 0 0-5.68-1.33", key: "1gzdoj" }],
  ["path", { d: "M9 9v3a3 3 0 0 0 5.12 2.12", key: "r2i35w" }],
  ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const bc = Me("Mic", [
  [
    "path",
    {
      d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z",
      key: "131961",
    },
  ],
  ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2", key: "1vc78b" }],
  ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Tc = Me("Monitor", [
  [
    "rect",
    { width: "20", height: "14", x: "2", y: "3", rx: "2", key: "48i651" },
  ],
  ["line", { x1: "8", x2: "16", y1: "21", y2: "21", key: "1svkeh" }],
  ["line", { x1: "12", x2: "12", y1: "17", y2: "21", key: "vw1qmm" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Pf = Me("MousePointerClick", [
  ["path", { d: "M14 4.1 12 6", key: "ita8i4" }],
  ["path", { d: "m5.1 8-2.9-.8", key: "1go3kf" }],
  ["path", { d: "m6 12-1.9 2", key: "mnht97" }],
  ["path", { d: "M7.2 2.2 8 5.1", key: "1cfko1" }],
  [
    "path",
    {
      d: "M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z",
      key: "s0h3yz",
    },
  ],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const zf = Me("MousePointer", [
  ["path", { d: "M12.586 12.586 19 19", key: "ea5xo7" }],
  [
    "path",
    {
      d: "M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z",
      key: "277e5u",
    },
  ],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Rf = Me("Move", [
  ["path", { d: "M12 2v20", key: "t6zp3m" }],
  ["path", { d: "m15 19-3 3-3-3", key: "11eu04" }],
  ["path", { d: "m19 9 3 3-3 3", key: "1mg7y2" }],
  ["path", { d: "M2 12h20", key: "9i4pu4" }],
  ["path", { d: "m5 9-3 3 3 3", key: "j64kie" }],
  ["path", { d: "m9 5 3-3 3 3", key: "l8vdw6" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const _f = Me("Palette", [
  [
    "circle",
    { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "1okk4w" },
  ],
  [
    "circle",
    { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "f64h9f" },
  ],
  [
    "circle",
    { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "fotxhn" },
  ],
  [
    "circle",
    { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "qy21gx" },
  ],
  [
    "path",
    {
      d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",
      key: "12rzf8",
    },
  ],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const If = Me("Pause", [
  [
    "rect",
    { x: "14", y: "4", width: "4", height: "16", rx: "1", key: "zuxfzm" },
  ],
  [
    "rect",
    { x: "6", y: "4", width: "4", height: "16", rx: "1", key: "1okwgv" },
  ],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Lf = Me("Play", [
  ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Df = Me("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ff = Me("RefreshCw", [
  [
    "path",
    { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" },
  ],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  [
    "path",
    { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" },
  ],
  ["path", { d: "M8 16H3v5", key: "1cv678" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Af = Me("RotateCcw", [
  [
    "path",
    { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" },
  ],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Of = Me("Scan", [
  ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
  ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
  ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
  ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const fc = Me("Scissors", [
  ["circle", { cx: "6", cy: "6", r: "3", key: "1lh9wr" }],
  ["path", { d: "M8.12 8.12 12 12", key: "1alkpv" }],
  ["path", { d: "M20 4 8.12 15.88", key: "xgtan2" }],
  ["circle", { cx: "6", cy: "18", r: "3", key: "fqmcym" }],
  ["path", { d: "M14.8 14.8 20 20", key: "ptml3r" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const $f = Me("Settings", [
  [
    "path",
    {
      d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",
      key: "1qme2f",
    },
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Hf = Me("ShieldAlert", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y",
    },
  ],
  ["path", { d: "M12 8v4", key: "1got3b" }],
  ["path", { d: "M12 16h.01", key: "1drbdi" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Wf = Me("Smartphone", [
  [
    "rect",
    {
      width: "14",
      height: "20",
      x: "5",
      y: "2",
      rx: "2",
      ry: "2",
      key: "1yt0o3",
    },
  ],
  ["path", { d: "M12 18h.01", key: "mhygvu" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Hs = Me("Sparkles", [
  [
    "path",
    {
      d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
      key: "4pj2yx",
    },
  ],
  ["path", { d: "M20 3v4", key: "1olli1" }],
  ["path", { d: "M22 5h-4", key: "1gvqau" }],
  ["path", { d: "M4 17v2", key: "vumght" }],
  ["path", { d: "M5 18H3", key: "zchphs" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Pc = Me("Square", [
  [
    "rect",
    { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" },
  ],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const pc = Me("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Uf = Me("Undo2", [
  ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
  [
    "path",
    {
      d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
      key: "f3b9sd",
    },
  ],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Vf = Me("Upload", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "17 8 12 3 7 8", key: "t8dd8p" }],
  ["line", { x1: "12", x2: "12", y1: "3", y2: "15", key: "widbto" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Bf = Me("VideoOff", [
  [
    "path",
    {
      d: "M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196",
      key: "w8jjjt",
    },
  ],
  [
    "path",
    {
      d: "M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2",
      key: "1xawa7",
    },
  ],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const zc = Me("Video", [
  [
    "path",
    {
      d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5",
      key: "ftymec",
    },
  ],
  [
    "rect",
    { x: "2", y: "6", width: "14", height: "12", rx: "2", key: "158x01" },
  ],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Xf = Me("Volume2", [
  [
    "path",
    {
      d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
      key: "uqj9uw",
    },
  ],
  ["path", { d: "M16 9a5 5 0 0 1 0 6", key: "1q6k2b" }],
  ["path", { d: "M19.364 18.364a9 9 0 0 0 0-12.728", key: "ijwkga" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Yf = Me("VolumeX", [
  [
    "path",
    {
      d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
      key: "uqj9uw",
    },
  ],
  ["line", { x1: "22", x2: "16", y1: "9", y2: "15", key: "1ewh16" }],
  ["line", { x1: "16", x2: "22", y1: "9", y2: "15", key: "5ykzw1" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ws = Me("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const mc = Me("ZoomIn", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65", key: "13gj7c" }],
  ["line", { x1: "11", x2: "11", y1: "8", y2: "14", key: "1vmskp" }],
  ["line", { x1: "8", x2: "14", y1: "11", y2: "11", key: "durymu" }],
]);
function hc() {
  const a = [
      { t: 0, x: 0.5, y: 0.52 },
      { t: 900, x: 0.16, y: 0.26 },
      { t: 1250, x: 0.16, y: 0.26, click: !0 },
      { t: 2400, x: 0.16, y: 0.36, click: !0 },
      { t: 3800, x: 0.56, y: 0.42 },
      { t: 4300, x: 0.62, y: 0.46, click: !0 },
      { t: 5600, x: 0.68, y: 0.48 },
      { t: 6800, x: 0.84, y: 0.18 },
      { t: 7200, x: 0.84, y: 0.18, click: !0 },
      { t: 8400, x: 0.52, y: 0.56, click: !0 },
      { t: 10200, x: 0.48, y: 0.72 },
      { t: 12e3, x: 0.5, y: 0.5 },
    ],
    d = [],
    N = 16;
  for (let h = 0; h <= 12 * 1e3; h += N) {
    let I = 0;
    for (; I < a.length - 2 && a[I + 1].t < h;) I++;
    const $ = a[I],
      g = a[I + 1],
      F = Math.max(1, g.t - $.t),
      T = Math.max(0, Math.min(1, (h - $.t) / F)),
      M = T * T * (3 - 2 * T),
      R = $.x + (g.x - $.x) * M,
      W = $.y + (g.y - $.y) * M;
    d.push({
      t: h,
      x: Number(R.toFixed(4)),
      y: Number(W.toFixed(4)),
      type: "move",
      button: 0,
    });
  }
  for (const h of a)
    h.click &&
      (d.push({ t: h.t, x: h.x, y: h.y, type: "down", button: 0 }),
      d.push({ t: h.t + 120, x: h.x, y: h.y, type: "up", button: 0 }));
  return (
    d.sort((h, I) => h.t - I.t),
    {
      duration: 12,
      mouseEvents: d,
      zoomSegments: [
        {
          id: "demo-zoom-1",
          startTime: 1,
          endTime: 3.3,
          scale: 2.1,
          targetX: 0.18,
          targetY: 0.31,
          mode: "follow-cursor",
          label: "侧边栏导航特写",
        },
        {
          id: "demo-zoom-2",
          startTime: 4.1,
          endTime: 6.1,
          scale: 1.95,
          targetX: 0.62,
          targetY: 0.46,
          mode: "follow-cursor",
          label: "核心增长图表聚焦",
        },
        {
          id: "demo-zoom-3",
          startTime: 6.9,
          endTime: 9.5,
          scale: 2.25,
          targetX: 0.82,
          targetY: 0.22,
          mode: "follow-cursor",
          label: "右上角一键发布交互",
        },
      ],
    }
  );
}
function Qf(u, a, d, N) {
  (u.save(), (u.fillStyle = "#0f1117"), u.fillRect(0, 0, a, d));
  const v = a * 0.21;
  ((u.fillStyle = "#151821"),
    u.fillRect(0, 0, v, d),
    (u.strokeStyle = "#252a38"),
    (u.lineWidth = 1),
    u.beginPath(),
    u.moveTo(v, 0),
    u.lineTo(v, d),
    u.stroke(),
    (u.fillStyle = "#6366f1"),
    u.beginPath(),
    u.roundRect(a * 0.025, d * 0.06, a * 0.03, a * 0.03, 8),
    u.fill(),
    (u.fillStyle = "#f8fafc"),
    (u.font = `600 ${Math.round(a * 0.014)}px -apple-system, BlinkMacSystemFont, sans-serif`),
    u.fillText("Acme Cloud Studio", a * 0.065, d * 0.088));
  const h = [
      { label: "Overview", y: 0.18 },
      { label: "Realtime Analytics", y: 0.26 },
      { label: "Growth Campaigns", y: 0.36 },
      { label: "API Keys & Webhooks", y: 0.46 },
      { label: "Team Settings", y: 0.56 },
    ],
    I = N < 2.2 ? 1 : N < 3.8 ? 2 : 1;
  (h.forEach((te, we) => {
    const Z = d * te.y,
      ie = we === I;
    (ie &&
      ((u.fillStyle = "rgba(99, 102, 241, 0.18)"),
      u.beginPath(),
      u.roundRect(a * 0.018, Z - d * 0.032, v - a * 0.036, d * 0.058, 10),
      u.fill(),
      (u.strokeStyle = "rgba(99, 102, 241, 0.5)"),
      u.stroke()),
      (u.fillStyle = ie ? "#a5b4fc" : "#94a3b8"),
      (u.font = `${ie ? "600" : "500"} ${Math.round(a * 0.0115)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(te.label, a * 0.035, Z + d * 0.004));
  }),
    (u.fillStyle = "#f8fafc"),
    (u.font = `700 ${Math.round(a * 0.02)}px -apple-system, BlinkMacSystemFont, sans-serif`),
    u.fillText(
      I === 2 ? "Growth Campaigns · Q4 Launch" : "Realtime Product Telemetry",
      v + a * 0.04,
      d * 0.15,
    ));
  const $ = a * 0.76,
    g = d * 0.135,
    F = a * 0.16,
    T = d * 0.075,
    M = N >= 7.15 && N <= 9.8;
  ((u.fillStyle = M ? "#10b981" : "#6366f1"),
    u.beginPath(),
    u.roundRect($, g, F, T, 10),
    u.fill(),
    (u.fillStyle = "#ffffff"),
    (u.font = `600 ${Math.round(a * 0.012)}px -apple-system, BlinkMacSystemFont, sans-serif`),
    u.fillText(
      M ? "✓ Production Live" : "⚡ Deploy v2.4",
      $ + a * 0.025,
      g + T * 0.62,
    ),
    [
      { title: "ACTIVE USERS", val: "128,490", delta: "+24.8%", x: 0.25 },
      { title: "CONVERSION RATE", val: "6.84%", delta: "+1.42%", x: 0.49 },
      { title: "LATENCY (P95)", val: "18.2 ms", delta: "-6.4 ms", x: 0.73 },
    ].forEach((te, we) => {
      const Z = a * te.x,
        ie = d * 0.26,
        Ue = a * 0.21,
        Pe = d * 0.21,
        le = we === 1 && N >= 4.2 && N <= 6.2;
      ((u.fillStyle = le ? "#1e2436" : "#161923"),
        u.beginPath(),
        u.roundRect(Z, ie, Ue, Pe, 14),
        u.fill(),
        (u.strokeStyle = le ? "#6366f1" : "#262b3c"),
        (u.lineWidth = le ? 2 : 1),
        u.stroke(),
        (u.fillStyle = "#94a3b8"),
        (u.font = `600 ${Math.round(a * 0.0095)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(te.title, Z + a * 0.018, ie + d * 0.055),
        (u.fillStyle = "#f8fafc"),
        (u.font = `700 ${Math.round(a * 0.022)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(te.val, Z + a * 0.018, ie + d * 0.13),
        (u.fillStyle = "#34d399"),
        (u.font = `600 ${Math.round(a * 0.011)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(te.delta, Z + a * 0.018, ie + d * 0.175));
    }));
  const W = a * 0.25,
    ce = d * 0.52,
    O = a * 0.69,
    V = d * 0.39;
  ((u.fillStyle = "#161923"),
    u.beginPath(),
    u.roundRect(W, ce, O, V, 16),
    u.fill(),
    (u.strokeStyle = "#262b3c"),
    (u.lineWidth = 1),
    u.stroke(),
    u.save(),
    u.beginPath());
  const ee = 24;
  for (let te = 0; te <= ee; te++) {
    const we = W + a * 0.03 + (te / ee) * (O - a * 0.06),
      Z =
        Math.sin(te * 0.45 + N * 1.8) * (V * 0.16) +
        Math.cos(te * 0.22 - N * 0.9) * (V * 0.1),
      ie = ce + V * 0.56 - (te / ee) * (V * 0.18) + Z;
    te === 0 ? u.moveTo(we, ie) : u.lineTo(we, ie);
  }
  if (
    ((u.strokeStyle = "#818cf8"),
    (u.lineWidth = 3.5),
    u.stroke(),
    u.restore(),
    N >= 7.25 && N <= 9.35)
  ) {
    ((u.fillStyle = "rgba(9, 11, 17, 0.68)"), u.fillRect(0, 0, a, d));
    const te = a * 0.36,
      we = d * 0.32,
      Z = (a - te) / 2,
      ie = (d - we) / 2;
    ((u.fillStyle = "#1b2030"),
      u.beginPath(),
      u.roundRect(Z, ie, te, we, 18),
      u.fill(),
      (u.strokeStyle = "#6366f1"),
      (u.lineWidth = 2),
      u.stroke(),
      (u.fillStyle = "#f8fafc"),
      (u.font = `700 ${Math.round(a * 0.016)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText("Confirm Production Rollout", Z + a * 0.03, ie + d * 0.09),
      (u.fillStyle = "#94a3b8"),
      (u.font = `400 ${Math.round(a * 0.011)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(
        "All 14 edge regions passed health checks.",
        Z + a * 0.03,
        ie + d * 0.15,
      ));
    const Ue = N >= 8.4;
    ((u.fillStyle = Ue ? "#10b981" : "#4f46e5"),
      u.beginPath(),
      u.roundRect(Z + a * 0.03, ie + d * 0.2, te - a * 0.06, d * 0.075, 10),
      u.fill(),
      (u.fillStyle = "#ffffff"),
      (u.font = `600 ${Math.round(a * 0.012)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(
        Ue ? "✓ Deployed Successfully!" : "Confirm & Ship Now",
        Z + a * 0.11,
        ie + d * 0.248,
      ));
  }
  u.restore();
}
const Fs = [
    {
      id: "sequoia-twilight",
      name: "Sequoia 暮光紫",
      stops: ["#312e81", "#6d28d9", "#ec4899"],
      angle: 135,
    },
    {
      id: "sonoma-horizon",
      name: "Sonoma 极光蓝",
      stops: ["#0f172a", "#1d4ed8", "#06b6d4"],
      angle: 125,
    },
    {
      id: "ventura-sunset",
      name: "Ventura 琥珀橙",
      stops: ["#7c2d12", "#ea580c", "#facc15"],
      angle: 140,
    },
    {
      id: "emerald-glow",
      name: "翡翠森林",
      stops: ["#064e3b", "#059669", "#34d399"],
      angle: 135,
    },
    {
      id: "obsidian-pro",
      name: "黑曜石深空",
      stops: ["#09090b", "#18181b", "#27272a"],
      angle: 145,
    },
    {
      id: "cotton-candy",
      name: "柔和霓虹",
      stops: ["#4f46e5", "#a855f7", "#f43f5e"],
      angle: 120,
    },
    {
      id: "minimal-silver",
      name: "极简银灰",
      stops: ["#334155", "#64748b", "#94a3b8"],
      angle: 135,
    },
    {
      id: "custom-solid",
      name: "自定义纯色",
      stops: ["#1e1b4b", "#1e1b4b", "#1e1b4b"],
      angle: 0,
    },
  ],
  As = {
    mellow: { stiffness: 90, damping: 19, label: "柔和 (Mellow)" },
    smooth: { stiffness: 150, damping: 24, label: "丝滑 (Smooth)" },
    snappy: { stiffness: 240, damping: 29, label: "灵动 (Snappy)" },
    instant: { stiffness: 450, damping: 42, label: "快速 (Rapid)" },
  };
function Gr(u, a, d, N, v, h) {
  const I = Math.min(h, 0.05),
    $ = -N * (u - d),
    g = -v * a,
    F = $ + g,
    T = a + F * I;
  return { value: u + T * I, velocity: T };
}
function gc(u, a) {
  const d = u.filter((I) => I.type === "down");
  if (d.length === 0) return [];
  const N = [],
    v = 0.25,
    h = 1.65;
  for (let I = 0; I < d.length; I++) {
    const $ = d[I],
      g = $.t / 1e3,
      F = Math.max(0, Number((g - v).toFixed(2))),
      T = Math.min(Math.max(a, g + 1), Number((g + h).toFixed(2))),
      M = N[N.length - 1];
    M && F <= M.endTime + 0.35
      ? ((M.endTime = Math.max(M.endTime, T)),
        Math.hypot($.x - M.targetX, $.y - M.targetY) > 0.14
          ? (M.mode = "follow-cursor")
          : ((M.targetX = Number(((M.targetX + $.x) / 2).toFixed(3))),
            (M.targetY = Number(((M.targetY + $.y) / 2).toFixed(3)))))
      : N.push({
          id: `zoom-${Date.now()}-${I}`,
          startTime: F,
          endTime: Math.max(F + 0.8, T),
          scale: 2,
          targetX: Number($.x.toFixed(3)),
          targetY: Number($.y.toFixed(3)),
          mode: "follow-cursor",
          label: `自动缩放 #${N.length + 1}`,
        });
  }
  return N;
}
function Os(u, a) {
  if (!u || u.length === 0)
    return {
      x: 0.5,
      y: 0.5,
      isPressed: !1,
      recentClickAgeMs: null,
      clickX: 0.5,
      clickY: 0.5,
    };
  const d = a * 1e3;
  let N = 0,
    v = u.length - 1;
  for (; N < v;) {
    const W = (N + v + 1) >> 1;
    u[W].t <= d ? (N = W) : (v = W - 1);
  }
  const h = u[N],
    I = u[Math.min(u.length - 1, N + 1)];
  let $ = h.x,
    g = h.y;
  if (I && I.t > h.t && d >= h.t && d <= I.t) {
    const W = (d - h.t) / (I.t - h.t);
    (($ = h.x + (I.x - h.x) * W), (g = h.y + (I.y - h.y) * W));
  }
  let F = null,
    T = $,
    M = g,
    R = !1;
  for (let W = N; W >= 0; W--) {
    const ce = d - u[W].t;
    if (ce > 600) break;
    if (u[W].type === "down" && ce >= 0) {
      ((F = ce), (T = u[W].x), (M = u[W].y), ce < 160 && (R = !0));
      break;
    }
  }
  return {
    x: $,
    y: g,
    isPressed: R,
    recentClickAgeMs: F,
    clickX: T,
    clickY: M,
  };
}
function Ds(u, a, d, N = 1) {
  const v = Math.max(0.25, Math.min(8, N || 1)),
    h = Math.max(0, a),
    I = Math.max(h + 0.05, d),
    $ =
      u && u.length > 0
        ? [...u].sort((T, M) => T.startTime - M.startTime)
        : [{ id: "default-clip", startTime: h, endTime: I, speed: 1 }],
    g = [];
  let F = 0;
  for (const T of $) {
    if (T.deleted) continue;
    const M = Math.max(h, T.startTime),
      R = Math.min(I, T.endTime),
      W = R - M;
    if (W <= 0.001) continue;
    const O = Math.max(0.25, Math.min(8, T.speed || 1)) * v,
      V = W / O;
    (g.push({
      clipId: T.id,
      sourceStart: Number(M.toFixed(4)),
      sourceEnd: Number(R.toFixed(4)),
      sourceDuration: Number(W.toFixed(4)),
      effectiveSpeed: Number(O.toFixed(4)),
      outputStart: Number(F.toFixed(4)),
      outputEnd: Number((F + V).toFixed(4)),
      outputDuration: Number(V.toFixed(4)),
    }),
      (F += V));
  }
  return {
    slices: g,
    totalOutputDuration: Number(F.toFixed(4)),
    firstSourceTime: g.length > 0 ? g[0].sourceStart : h,
    lastSourceTime: g.length > 0 ? g[g.length - 1].sourceEnd : I,
  };
}
function Zo(u, a) {
  if (u.slices.length === 0)
    return {
      sourceTime: u.firstSourceTime,
      sliceIndex: -1,
      slice: null,
      effectiveSpeed: 1,
      ended: !0,
    };
  const d = Math.max(0, a);
  if (d >= u.totalOutputDuration) {
    const v = u.slices.length - 1,
      h = u.slices[v];
    return {
      sourceTime: h.sourceEnd,
      sliceIndex: v,
      slice: h,
      effectiveSpeed: h.effectiveSpeed,
      ended: !0,
    };
  }
  for (let v = 0; v < u.slices.length; v++) {
    const h = u.slices[v];
    if (d >= h.outputStart && (d < h.outputEnd || v === u.slices.length - 1)) {
      const I = Math.max(0, d - h.outputStart);
      return {
        sourceTime: Math.min(h.sourceEnd, h.sourceStart + I * h.effectiveSpeed),
        sliceIndex: v,
        slice: h,
        effectiveSpeed: h.effectiveSpeed,
        ended: !1,
      };
    }
  }
  const N = u.slices[0];
  return {
    sourceTime: N.sourceStart,
    sliceIndex: 0,
    slice: N,
    effectiveSpeed: N.effectiveSpeed,
    ended: !1,
  };
}
function Rc(u, a) {
  if (u.slices.length === 0)
    return {
      outputTime: 0,
      snappedSourceTime: u.firstSourceTime,
      sliceIndex: -1,
      slice: null,
      wasInDeletedGap: !0,
    };
  for (let v = 0; v < u.slices.length; v++) {
    const h = u.slices[v];
    if (a >= h.sourceStart - 1e-4 && a <= h.sourceEnd + 1e-4) {
      const I = Math.max(0, Math.min(h.sourceDuration, a - h.sourceStart));
      return {
        outputTime: h.outputStart + I / h.effectiveSpeed,
        snappedSourceTime: h.sourceStart + I,
        sliceIndex: v,
        slice: h,
        wasInDeletedGap: !1,
      };
    }
    if (a < h.sourceStart)
      return {
        outputTime: h.outputStart,
        snappedSourceTime: h.sourceStart,
        sliceIndex: v,
        slice: h,
        wasInDeletedGap: !0,
      };
  }
  const d = u.slices.length - 1,
    N = u.slices[d];
  return {
    outputTime: N.outputEnd,
    snappedSourceTime: N.sourceEnd,
    sliceIndex: d,
    slice: N,
    wasInDeletedGap: !0,
  };
}
function Kf(u, a, d, N) {
  if (u.slices.length === 0 || u.totalOutputDuration <= 0.001)
    return {
      sourceTime: u.firstSourceTime,
      outputTime: 0,
      effectiveSpeed: 1,
      discontinuity: !1,
      ended: !0,
    };
  const v = Rc(u, a),
    h = v.outputTime + Math.max(0, d);
  if (h >= u.totalOutputDuration) {
    if (N) {
      const F = u.slices[0];
      return {
        sourceTime: F.sourceStart,
        outputTime: 0,
        effectiveSpeed: F.effectiveSpeed,
        discontinuity: !0,
        ended: !1,
      };
    }
    const g = u.slices[u.slices.length - 1];
    return {
      sourceTime: g.sourceEnd,
      outputTime: u.totalOutputDuration,
      effectiveSpeed: g.effectiveSpeed,
      discontinuity: !1,
      ended: !0,
    };
  }
  const I = Zo(u, h),
    $ = v.wasInDeletedGap || I.sliceIndex !== v.sliceIndex;
  return {
    sourceTime: I.sourceTime,
    outputTime: h,
    effectiveSpeed: I.effectiveSpeed,
    discontinuity: $,
    ended: !1,
  };
}
function vc(u) {
  const {
    events: a,
    recordStartEpochMs: d,
    trackerStartEpochMs: N,
    captureBounds: v,
    areaCrop: h,
  } = u;
  if (!a || a.length === 0) return [];
  const I = d !== void 0 && N !== void 0 ? d - N : 0,
    $ = [];
  for (const g of a) {
    const F = g.epochMs !== void 0 && d !== void 0 ? g.epochMs - d : g.t - I;
    if (F < -50) continue;
    const T = Math.max(0, Number(F.toFixed(1)));
    if (g.inBounds === !1) continue;
    let M = g.x,
      R = g.y;
    (typeof g.relX == "number" &&
    typeof g.relY == "number" &&
    typeof g.screenW == "number" &&
    typeof g.screenH == "number" &&
    g.screenW > 1 &&
    g.screenH > 1
      ? ((M = g.relX / g.screenW), (R = g.relY / g.screenH))
      : typeof g.rawX == "number" &&
          typeof g.rawY == "number" &&
          typeof g.targetX == "number" &&
          typeof g.targetY == "number" &&
          typeof g.screenW == "number" &&
          typeof g.screenH == "number" &&
          g.screenW > 1 &&
          g.screenH > 1
        ? ((M = (g.rawX - g.targetX) / g.screenW),
          (R = (g.rawY - g.targetY) / g.screenH))
        : v &&
          v.width > 1 &&
          v.height > 1 &&
          typeof g.rawX == "number" &&
          typeof g.rawY == "number" &&
          ((M = (g.rawX - v.x) / v.width), (R = (g.rawY - v.y) / v.height)),
      !(M < 0 || M > 1 || R < 0 || R > 1) &&
        ((h &&
          h.w > 0.02 &&
          h.h > 0.02 &&
          ((M = (M - h.x) / h.w),
          (R = (R - h.y) / h.h),
          M < 0 || M > 1 || R < 0 || R > 1)) ||
          $.push({
            ...g,
            t: T,
            x: Number(M.toFixed(4)),
            y: Number(R.toFixed(4)),
            inBounds: !0,
          })));
  }
  return $.sort((g, F) => g.t - F.t);
}
function yc() {
  return {
    scale: 1,
    scaleVel: 0,
    focusX: 0.5,
    focusXVel: 0,
    focusY: 0.5,
    focusYVel: 0,
    cursorX: 0.5,
    cursorXVel: 0,
    cursorY: 0.5,
    cursorYVel: 0,
    webcamScale: 1,
    webcamScaleVel: 0,
  };
}
function xc(u, a = 1920, d = 1080) {
  switch (u) {
    case "16:9":
      return { width: 1920, height: 1080 };
    case "9:16":
      return { width: 1080, height: 1920 };
    case "1:1":
      return { width: 1440, height: 1440 };
    case "4:3":
      return { width: 1600, height: 1200 };
    case "original":
    default: {
      const N = a / Math.max(1, d),
        v = 1920,
        h = Math.round(v / N);
      return { width: v, height: h };
    }
  }
}
let dn = null,
  Go = null;
function Gf(u, a, d, N, v, h, I, $, g, F) {
  if (a.readyState >= 2 && !a.seeking && a.videoWidth > 0 && a.videoHeight > 0)
    try {
      if ((u.drawImage(a, d, N, v, h, I, $, g, F), typeof document < "u")) {
        const M = Math.max(1, Math.round(g)),
          R = Math.max(1, Math.round(F));
        (dn ||
          ((dn = document.createElement("canvas")), (Go = dn.getContext("2d"))),
          dn &&
            Go &&
            ((dn.width !== M || dn.height !== R) &&
              ((dn.width = M), (dn.height = R)),
            Go.clearRect(0, 0, M, R),
            Go.drawImage(a, d, N, v, h, 0, 0, M, R)));
      }
      return !0;
    } catch {}
  if (dn && dn.width > 0 && dn.height > 0)
    return (u.drawImage(dn, I, $, g, F), !0);
  if (a.videoWidth > 0 && a.videoHeight > 0)
    try {
      return (u.drawImage(a, d, N, v, h, I, $, g, F), !0);
    } catch {}
  return !1;
}
function wc(u) {
  const {
    ctx: a,
    canvasW: d,
    canvasH: N,
    videoEl: v,
    webcamEl: h,
    isDemoMode: I,
    timeSec: $,
    config: g,
    springState: F,
    mouseEvents: T,
    areaCrop: M,
  } = u;
  (a.save(), a.clearRect(0, 0, d, N));
  const R = Fs.find((pe) => pe.id === g.wallpaperId) || Fs[0];
  if (g.wallpaperId === "custom-solid")
    ((a.fillStyle = g.customColor || "#1e1b4b"), a.fillRect(0, 0, d, N));
  else {
    const pe = (R.angle * Math.PI) / 180,
      lt = d / 2,
      qe = N / 2,
      We = Math.hypot(d, N) / 2,
      Ye = a.createLinearGradient(
        lt - Math.cos(pe) * We,
        qe - Math.sin(pe) * We,
        lt + Math.cos(pe) * We,
        qe + Math.sin(pe) * We,
      );
    (Ye.addColorStop(0, R.stops[0]),
      Ye.addColorStop(0.52, R.stops[1]),
      Ye.addColorStop(1, R.stops[2]),
      (a.fillStyle = Ye),
      a.fillRect(0, 0, d, N));
    const wt = a.createRadialGradient(
      d * 0.25,
      N * 0.2,
      10,
      d * 0.5,
      N * 0.5,
      d * 0.75,
    );
    (wt.addColorStop(0, "rgba(255, 255, 255, 0.10)"),
      wt.addColorStop(1, "rgba(0, 0, 0, 0.18)"),
      (a.fillStyle = wt),
      a.fillRect(0, 0, d, N));
  }
  const W = !I && v && v.videoWidth > 0 ? v.videoWidth : 1920,
    ce = !I && v && v.videoHeight > 0 ? v.videoHeight : 1080,
    O = M ? Math.max(64, W * M.w) : W,
    V = M ? Math.max(64, ce * M.h) : ce,
    ee = Math.min(d, N) / 1080,
    te = g.padding * ee,
    we = Math.max(100, d - te * 2),
    Z = Math.max(100, N - te * 2),
    ie = g.macosHeader ? Math.round(36 * ee) : 0,
    Ue = O / Math.max(1, V),
    Pe = Math.max(60, Z - ie),
    le = we / Pe;
  let De = we,
    de = Pe;
  Ue > le ? (de = we / Ue) : (De = Pe * Ue);
  const ge = De,
    ze = de + ie,
    ve = (d - ge) / 2,
    $e = (N - ze) / 2,
    rt = g.borderRadius * ee,
    _ = Math.max(1, F.scale),
    ne = Math.max(0, Math.min(1, F.focusX)),
    z = Math.max(0, Math.min(1, F.focusY));
  a.save();
  const X = ve + ne * ge,
    L = $e + z * ze,
    c = d / 2,
    y = N / 2,
    K = Math.min(1, Math.max(0, (_ - 1) / 0.85)),
    re = c + (c - X) * (_ - 1) * K,
    fe = y + (y - L) * (_ - 1) * K;
  if (
    (a.translate(re, fe),
    a.scale(_, _),
    a.translate(-c, -y),
    g.motionBlur &&
      Math.abs(F.scaleVel) > 0.35 &&
      (a.shadowColor = "rgba(99, 102, 241, 0.18)"),
    g.shadowIntensity > 0 && g.padding > 0)
  ) {
    a.save();
    const pe = (g.shadowIntensity / 100) * 0.68;
    ((a.shadowColor = `rgba(0, 0, 0, ${pe.toFixed(2)})`),
      (a.shadowBlur = (g.shadowIntensity * 0.9 + 18) * ee),
      (a.shadowOffsetX = 0),
      (a.shadowOffsetY = (g.shadowIntensity * 0.28 + 10) * ee),
      (a.fillStyle = "#090a0f"),
      a.beginPath(),
      a.roundRect(ve, $e, ge, ze, rt),
      a.fill(),
      a.restore());
  }
  if (
    (a.save(),
    a.beginPath(),
    a.roundRect(ve, $e, ge, ze, rt),
    a.clip(),
    g.macosHeader)
  ) {
    ((a.fillStyle = "#181a20"), a.fillRect(ve, $e, ge, ie));
    const pe = $e + ie / 2,
      lt = Math.max(4, 6.2 * ee);
    (["#ff5f56", "#ffbd2e", "#27c93f"].forEach((We, Ye) => {
      ((a.fillStyle = We),
        a.beginPath(),
        a.arc(ve + (20 + Ye * 20) * ee, pe, lt, 0, Math.PI * 2),
        a.fill());
    }),
      (a.strokeStyle = "rgba(255, 255, 255, 0.07)"),
      (a.lineWidth = 1),
      a.beginPath(),
      a.moveTo(ve, $e + ie),
      a.lineTo(ve + ge, $e + ie),
      a.stroke());
  }
  const ye = $e + ie;
  if (I) (a.save(), a.translate(ve, ye), Qf(a, De, de, $), a.restore());
  else {
    let pe = !1;
    if (v) {
      const lt = M ? M.x * W : 0,
        qe = M ? M.y * ce : 0,
        We = M ? M.w * W : W,
        Ye = M ? M.h * ce : ce;
      pe = Gf(a, v, lt, qe, We, Ye, ve, ye, De, de);
    }
    pe || ((a.fillStyle = "#090a0f"), a.fillRect(ve, ye, De, de));
  }
  const Te = Os(T, $),
    Fe = ve + (g.smoothCursorMove ? F.cursorX : Te.x) * De,
    Ve = ye + (g.smoothCursorMove ? F.cursorY : Te.y) * de;
  if (g.showClickRipple && Te.recentClickAgeMs !== null) {
    const pe = Math.min(1, Te.recentClickAgeMs / 520),
      lt = (10 + pe * 44) * ee,
      qe = (1 - pe) * 0.78,
      We = ve + Te.clickX * De,
      Ye = ye + Te.clickY * de;
    (a.save(),
      (a.strokeStyle = `rgba(99, 102, 241, ${qe.toFixed(3)})`),
      (a.lineWidth = 3.2 * ee),
      a.beginPath(),
      a.arc(We, Ye, lt, 0, Math.PI * 2),
      a.stroke(),
      (a.fillStyle = `rgba(129, 140, 248, ${(qe * 0.28).toFixed(3)})`),
      a.beginPath(),
      a.arc(We, Ye, lt * 0.55, 0, Math.PI * 2),
      a.fill(),
      a.restore());
  }
  if (g.cursorScale > 0 && T.length > 0) {
    const pe = Te.isPressed ? 0.84 : 1,
      lt = g.cursorScale * pe * ee * 1.35;
    (a.save(),
      a.translate(Fe, Ve),
      a.scale(lt, lt),
      (a.shadowColor = "rgba(0, 0, 0, 0.55)"),
      (a.shadowBlur = 8),
      (a.shadowOffsetX = 1),
      (a.shadowOffsetY = 3),
      a.beginPath(),
      a.moveTo(0, 0),
      a.lineTo(0, 19),
      a.lineTo(4.6, 14.8),
      a.lineTo(8.1, 22.5),
      a.lineTo(11.1, 21.1),
      a.lineTo(7.6, 13.5),
      a.lineTo(13.8, 13.5),
      a.closePath(),
      (a.fillStyle = "#111827"),
      a.fill(),
      (a.lineWidth = 1.6),
      (a.strokeStyle = "#ffffff"),
      a.stroke(),
      a.restore());
  }
  if (
    (a.restore(),
    g.insetBorder &&
      g.padding > 0 &&
      (a.save(),
      (a.strokeStyle = "rgba(255, 255, 255, 0.22)"),
      (a.lineWidth = Math.max(1, 1.5 * ee)),
      a.beginPath(),
      a.roundRect(ve, $e, ge, ze, rt),
      a.stroke(),
      a.restore()),
    a.restore(),
    g.webcamEnabled && h && h.readyState >= 2)
  ) {
    const pe = g.webcamSize * ee,
      lt = g.webcamShrinkOnZoom ? F.webcamScale : 1,
      qe = pe * (g.webcamShape === "rounded" ? 1.28 : 1) * lt,
      We = pe * lt,
      Ye = Math.max(28 * ee, te * 0.55);
    let wt = d - qe - Ye,
      jt = N - We - Ye;
    if (
      (g.webcamCorner === "bottom-left"
        ? ((wt = Ye), (jt = N - We - Ye))
        : g.webcamCorner === "top-right"
          ? ((wt = d - qe - Ye), (jt = Ye))
          : g.webcamCorner === "top-left" && ((wt = Ye), (jt = Ye)),
      a.save(),
      (a.shadowColor = "rgba(0, 0, 0, 0.55)"),
      (a.shadowBlur = 24 * ee),
      (a.shadowOffsetY = 8 * ee),
      a.beginPath(),
      g.webcamShape === "circle")
    )
      a.arc(wt + qe / 2, jt + We / 2, We / 2, 0, Math.PI * 2);
    else {
      const Nn = g.webcamShape === "rounded" ? 24 * ee : 10 * ee;
      a.roundRect(wt, jt, qe, We, Nn);
    }
    ((a.fillStyle = "#000"), a.fill(), a.clip());
    const Re = h.videoWidth || 640,
      qt = h.videoHeight || 480,
      B = Re / qt,
      ht = qe / We;
    let Et = 0,
      fn = 0,
      kn = Re,
      Sn = qt;
    if (
      (B > ht
        ? ((kn = qt * ht), (Et = (Re - kn) / 2))
        : ((Sn = Re / ht), (fn = (qt - Sn) / 2)),
      a.translate(wt + qe, jt),
      a.scale(-1, 1),
      a.drawImage(h, Et, fn, kn, Sn, 0, 0, qe, We),
      a.restore(),
      a.save(),
      (a.strokeStyle = "rgba(255, 255, 255, 0.35)"),
      (a.lineWidth = 2.2 * ee),
      a.beginPath(),
      g.webcamShape === "circle")
    )
      a.arc(wt + qe / 2, jt + We / 2, We / 2, 0, Math.PI * 2);
    else {
      const Nn = g.webcamShape === "rounded" ? 24 * ee : 10 * ee;
      a.roundRect(wt, jt, qe, We, Nn);
    }
    (a.stroke(), a.restore());
  }
  return (
    a.restore(),
    {
      canvasW: d,
      canvasH: N,
      frameX: ve,
      frameY: $e + ie,
      frameW: De,
      frameH: de,
      scale: _,
      focusX: ne,
      focusY: z,
    }
  );
}
const Zf = ({
    duration: u,
    currentTime: a,
    trimStart: d,
    trimEnd: N,
    isPlaying: v,
    clipSegments: h,
    selectedClipId: I,
    zoomSegments: $,
    selectedSegmentId: g,
    mouseEvents: F,
    onSeek: T,
    onTogglePlay: M,
    onTrimChange: R,
    onSelectClip: W,
    onSplitClipAtPlayhead: ce,
    onUpdateClip: O,
    onDeleteOrRestoreClip: V,
    onResetClips: ee,
    onSelectSegment: te,
    onAddSegment: we,
    onUpdateSegment: Z,
    onDeleteSegment: ie,
    onRegenerateAutoZoom: Ue,
  }) => {
    const Pe = C.useRef(null),
      [le, De] = C.useState(null),
      de = Math.max(0.5, u),
      ge = $.find((_) => _.id === g) || null,
      ze = h.find((_) => _.id === I) || null,
      ve = C.useMemo(() => F.filter((_) => _.type === "down"), [F]),
      $e = C.useCallback(
        (_) => {
          if (!Pe.current) return 0;
          const ne = Pe.current.getBoundingClientRect(),
            z = Math.max(0, Math.min(1, (_ - ne.left) / Math.max(1, ne.width)));
          return Number((z * de).toFixed(2));
        },
        [de],
      );
    C.useEffect(() => {
      if (!le) return;
      const _ = (z) => {
          if (!Pe.current) return;
          const X = Pe.current.getBoundingClientRect(),
            L = ((z.clientX - le.initialX) / Math.max(1, X.width)) * de;
          if (le.type === "playhead") T($e(z.clientX));
          else if (le.type === "trim-left") {
            const c = Math.max(0, Math.min(N - 0.5, le.initialStart + L));
            R(Number(c.toFixed(2)), N);
          } else if (le.type === "trim-right") {
            const c = Math.min(de, Math.max(d + 0.5, le.initialEnd + L));
            R(d, Number(c.toFixed(2)));
          } else if (le.segId) {
            const c = le.initialEnd - le.initialStart;
            if (le.type === "seg-move") {
              const y = Math.max(0, Math.min(de - c, le.initialStart + L));
              Z(le.segId, {
                startTime: Number(y.toFixed(2)),
                endTime: Number((y + c).toFixed(2)),
              });
            } else if (le.type === "seg-left") {
              const y = Math.max(
                0,
                Math.min(le.initialEnd - 0.4, le.initialStart + L),
              );
              Z(le.segId, { startTime: Number(y.toFixed(2)) });
            } else if (le.type === "seg-right") {
              const y = Math.min(
                de,
                Math.max(le.initialStart + 0.4, le.initialEnd + L),
              );
              Z(le.segId, { endTime: Number(y.toFixed(2)) });
            }
          }
        },
        ne = () => De(null);
      return (
        window.addEventListener("mousemove", _),
        window.addEventListener("mouseup", ne),
        () => {
          (window.removeEventListener("mousemove", _),
            window.removeEventListener("mouseup", ne));
        }
      );
    }, [le, de, d, N, $e, T, R, Z]);
    const rt = (_) => {
      const ne = Math.floor(_ / 60),
        z = (_ % 60).toFixed(1).padStart(4, "0");
      return `${ne}:${z}`;
    };
    return s.jsxs("div", {
      className:
        "h-60 bg-[#12141a] border-t border-[#232733] flex flex-col px-4 py-2.5 select-none",
      children: [
        s.jsxs("div", {
          className: "flex items-center justify-between mb-2.5 gap-2",
          children: [
            s.jsxs("div", {
              className: "flex items-center gap-2",
              children: [
                s.jsx("button", {
                  onClick: M,
                  className:
                    "flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition shadow",
                  title: v ? "暂停 (Space)" : "播放 (Space)",
                  children: v
                    ? s.jsx(If, { className: "w-4 h-4" })
                    : s.jsx(Lf, { className: "w-4 h-4 ml-0.5" }),
                }),
                s.jsx("button", {
                  onClick: () => T(d),
                  className:
                    "flex items-center justify-center w-8 h-8 rounded-lg bg-[#1c2029] hover:bg-[#252a36] text-zinc-300 transition",
                  title: "回到起点",
                  children: s.jsx(Af, { className: "w-3.5 h-3.5" }),
                }),
                s.jsxs("div", {
                  className:
                    "text-xs font-mono bg-[#181b23] border border-[#262b38] px-2.5 py-1 rounded-md text-zinc-300",
                  children: [
                    s.jsx("span", {
                      className: "text-indigo-400 font-semibold",
                      children: rt(a),
                    }),
                    s.jsx("span", {
                      className: "text-zinc-500 mx-1",
                      children: "/",
                    }),
                    s.jsx("span", { children: rt(de) }),
                  ],
                }),
                s.jsxs("button", {
                  onClick: ce,
                  className:
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-semibold text-amber-300 transition",
                  title: "在当前播放帧位置一刀切分视频轨道 (快捷键 S)",
                  children: [
                    s.jsx(fc, { className: "w-3.5 h-3.5 text-amber-400" }),
                    "在此帧切分 (Split · S)",
                  ],
                }),
                h.length > 1 &&
                  s.jsxs("button", {
                    onClick: ee,
                    className:
                      "flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#191c24] hover:bg-[#222733] border border-[#2a3040] text-[11px] text-zinc-400 hover:text-zinc-200 transition",
                    title: "合并还原所有切分片段",
                    children: [s.jsx(Uf, { className: "w-3 h-3" }), "还原切分"],
                  }),
              ],
            }),
            ze
              ? s.jsxs("div", {
                  className:
                    "flex items-center gap-3 bg-[#172026] border border-emerald-500/40 px-3 py-1 rounded-lg text-xs",
                  children: [
                    s.jsxs("span", {
                      className:
                        "text-emerald-300 font-medium flex items-center gap-1",
                      children: [
                        s.jsx(Ec, { className: "w-3.5 h-3.5" }),
                        "片段 (",
                        ze.startTime.toFixed(1),
                        "s -",
                        " ",
                        ze.endTime.toFixed(1),
                        "s)",
                      ],
                    }),
                    s.jsx("div", {
                      className:
                        "flex items-center gap-1 bg-[#10161b] p-0.5 rounded border border-emerald-500/25",
                      children: [0.5, 1, 1.5, 2, 3, 4].map((_) =>
                        s.jsxs(
                          "button",
                          {
                            onClick: () => O(ze.id, { speed: _ }),
                            className: `px-1.5 py-0.5 rounded text-[11px] font-mono transition ${ze.speed === _ ? "bg-emerald-600 text-white font-semibold" : "text-zinc-400 hover:text-zinc-200"}`,
                            children: [_, "x"],
                          },
                          _,
                        ),
                      ),
                    }),
                    s.jsxs("button", {
                      onClick: () => V(ze.id),
                      className: `px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 transition ${ze.deleted ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30"}`,
                      title: "删除该切分片段后，播放与导出会自动跳过这段时间",
                      children: [
                        s.jsx(pc, { className: "w-3 h-3" }),
                        ze.deleted ? "恢复此片段" : "跳过/删除此片段",
                      ],
                    }),
                  ],
                })
              : ge
                ? s.jsxs("div", {
                    className:
                      "flex items-center gap-3 bg-[#191d26] border border-indigo-500/40 px-3 py-1 rounded-lg text-xs",
                    children: [
                      s.jsxs("span", {
                        className:
                          "text-indigo-300 font-medium flex items-center gap-1",
                        children: [
                          s.jsx(mc, { className: "w-3.5 h-3.5" }),
                          "缩放 (",
                          ge.startTime.toFixed(1),
                          "s -",
                          " ",
                          ge.endTime.toFixed(1),
                          "s)",
                        ],
                      }),
                      s.jsxs("div", {
                        className: "flex items-center gap-1.5",
                        children: [
                          s.jsx("span", {
                            className: "text-zinc-400",
                            children: "倍率",
                          }),
                          s.jsx("input", {
                            type: "range",
                            min: 1.2,
                            max: 3.2,
                            step: 0.05,
                            value: ge.scale,
                            onChange: (_) =>
                              Z(ge.id, { scale: parseFloat(_.target.value) }),
                            className: "w-20 accent-indigo-500 cursor-pointer",
                          }),
                          s.jsxs("span", {
                            className: "font-mono text-indigo-300 w-9",
                            children: [ge.scale.toFixed(1), "x"],
                          }),
                        ],
                      }),
                      s.jsxs("div", {
                        className:
                          "flex items-center gap-1 bg-[#12151c] p-0.5 rounded border border-[#272c3a]",
                        children: [
                          s.jsx("button", {
                            onClick: () => Z(ge.id, { mode: "follow-cursor" }),
                            className: `px-2 py-0.5 rounded text-[11px] transition ${ge.mode === "follow-cursor" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                            children: "跟随光标",
                          }),
                          s.jsxs("button", {
                            onClick: () => Z(ge.id, { mode: "manual" }),
                            className: `px-2 py-0.5 rounded text-[11px] transition flex items-center gap-1 ${ge.mode === "manual" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                            title: "点击上方预览画面可直接指定固定缩放焦点",
                            children: [
                              s.jsx(jc, { className: "w-3 h-3" }),
                              "固定焦点",
                            ],
                          }),
                        ],
                      }),
                      s.jsx("button", {
                        onClick: () => ie(ge.id),
                        className:
                          "text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-500/10 transition",
                        title: "删除此缩放块 (Delete)",
                        children: s.jsx(pc, { className: "w-3.5 h-3.5" }),
                      }),
                    ],
                  })
                : s.jsxs("div", {
                    className: "text-xs text-zinc-400 truncate",
                    children: [
                      "按 ",
                      s.jsx("span", {
                        className: "text-amber-300 font-mono",
                        children: "S",
                      }),
                      " ",
                      "键在当前帧切分视频并单独调节片段倍速 · 点击绿色片段调倍速 · 点击紫色块调缩放",
                    ],
                  }),
            s.jsxs("div", {
              className: "flex items-center gap-2 shrink-0",
              children: [
                s.jsxs("button", {
                  onClick: we,
                  className:
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1e222d] hover:bg-[#272c3a] border border-[#2e3446] text-xs font-medium text-zinc-200 transition",
                  children: [
                    s.jsx(Df, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "添加缩放",
                  ],
                }),
                s.jsxs("button", {
                  onClick: Ue,
                  className:
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-xs font-medium text-indigo-300 transition",
                  title: "根据录制的鼠标点击事件重新自动生成平滑缩放块",
                  children: [
                    s.jsx(Hs, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "智能缩放",
                  ],
                }),
              ],
            }),
          ],
        }),
        s.jsxs("div", {
          ref: Pe,
          onMouseDown: (_) => {
            _.target.dataset.stopTrack ||
              (T($e(_.clientX)),
              De({
                type: "playhead",
                initialX: _.clientX,
                initialStart: 0,
                initialEnd: 0,
              }));
          },
          className:
            "relative flex-1 bg-[#0d0f14] border border-[#222632] rounded-xl overflow-hidden flex flex-col justify-between px-0 py-2 cursor-pointer",
          children: [
            s.jsx("div", {
              className:
                "relative h-5 border-b border-[#1c202b] flex items-center text-[10px] font-mono text-zinc-500 pointer-events-none",
              children: Array.from({ length: 11 }).map((_, ne) => {
                const z = ne * 10,
                  X = ((de * ne) / 10).toFixed(1);
                return s.jsxs(
                  "div",
                  {
                    style: { left: `${z}%` },
                    className:
                      "absolute top-0 bottom-0 flex flex-col items-start",
                    children: [
                      s.jsx("div", {
                        className: "h-1.5 border-l border-zinc-700",
                      }),
                      s.jsxs("span", { className: "ml-1", children: [X, "s"] }),
                    ],
                  },
                  ne,
                );
              }),
            }),
            s.jsxs("div", {
              className:
                "relative h-12 my-1 mx-0 flex items-center bg-[#10131b]",
              children: [
                h.map((_, ne) => {
                  const z = (_.startTime / de) * 100,
                    X = Math.max(0.8, ((_.endTime - _.startTime) / de) * 100),
                    L = _.id === I;
                  return s.jsxs(
                    "div",
                    {
                      "data-stop-track": "true",
                      onClick: (c) => {
                        (c.stopPropagation(), te(null), W(_.id));
                      },
                      style: { left: `${z}%`, width: `${X}%` },
                      className: `absolute top-1 bottom-1 rounded-md border transition flex items-center justify-between px-2.5 overflow-hidden ${_.deleted ? "bg-rose-950/30 border-rose-500/30 opacity-45 line-through" : L ? "bg-emerald-500/30 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.28)] z-10" : "bg-emerald-500/18 border-emerald-500/40 hover:bg-emerald-500/25"}`,
                      children: [
                        s.jsxs("div", {
                          className:
                            "flex items-center gap-1.5 text-xs font-medium text-emerald-200 truncate pointer-events-none",
                          children: [
                            s.jsx(fc, {
                              className: "w-3 h-3 text-emerald-400 shrink-0",
                            }),
                            s.jsxs("span", {
                              className: "truncate",
                              children: [
                                "片段 #",
                                ne + 1,
                                " (",
                                _.startTime.toFixed(1),
                                "s-",
                                _.endTime.toFixed(1),
                                "s)",
                              ],
                            }),
                          ],
                        }),
                        s.jsx("div", {
                          className:
                            "flex items-center gap-1.5 shrink-0 pointer-events-none",
                          children: _.deleted
                            ? s.jsx("span", {
                                className:
                                  "px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 text-[10px] font-semibold",
                                children: "已跳过",
                              })
                            : s.jsxs("span", {
                                className: `px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${_.speed !== 1 ? "bg-amber-400 text-black" : "bg-black/40 text-emerald-300 border border-emerald-500/30"}`,
                                children: [_.speed, "x 倍速"],
                              }),
                        }),
                      ],
                    },
                    _.id,
                  );
                }),
                ve.map((_, ne) => {
                  const z = Math.max(0, Math.min(100, (_.t / 1e3 / de) * 100));
                  return s.jsx(
                    "div",
                    {
                      style: { left: `${z}%` },
                      title: `鼠标点击 @ ${(_.t / 1e3).toFixed(2)}s`,
                      className:
                        "absolute top-1.5 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24] pointer-events-none z-20",
                    },
                    ne,
                  );
                }),
                s.jsx("div", {
                  "data-stop-track": "true",
                  onMouseDown: (_) => {
                    (_.stopPropagation(),
                      De({
                        type: "trim-left",
                        initialX: _.clientX,
                        initialStart: d,
                        initialEnd: N,
                      }));
                  },
                  style: { left: `${(d / de) * 100}%` },
                  className:
                    "absolute top-0 bottom-0 w-2 bg-emerald-400 hover:bg-emerald-300 cursor-ew-resize z-20 flex items-center justify-center rounded-l",
                  title: "拖拽裁切整段起点",
                  children: s.jsx("div", {
                    className: "w-0.5 h-4 bg-black/70 rounded",
                  }),
                }),
                s.jsx("div", {
                  "data-stop-track": "true",
                  onMouseDown: (_) => {
                    (_.stopPropagation(),
                      De({
                        type: "trim-right",
                        initialX: _.clientX,
                        initialStart: d,
                        initialEnd: N,
                      }));
                  },
                  style: { left: `calc(${(N / de) * 100}% - 8px)` },
                  className:
                    "absolute top-0 bottom-0 w-2 bg-emerald-400 hover:bg-emerald-300 cursor-ew-resize z-20 flex items-center justify-center rounded-r",
                  title: "拖拽裁切整段终点",
                  children: s.jsx("div", {
                    className: "w-0.5 h-4 bg-black/70 rounded",
                  }),
                }),
              ],
            }),
            s.jsxs("div", {
              className:
                "relative h-12 bg-[#12151e] border-t border-[#1d2130] flex items-center",
              children: [
                s.jsx("span", {
                  className:
                    "ml-3 text-[11px] text-zinc-500 pointer-events-none",
                  children: "ZOOM 镜头轨道",
                }),
                $.map((_) => {
                  const ne = (_.startTime / de) * 100,
                    z = Math.max(1.5, ((_.endTime - _.startTime) / de) * 100),
                    X = _.id === g;
                  return s.jsxs(
                    "div",
                    {
                      "data-stop-track": "true",
                      onMouseDown: (L) => {
                        (L.stopPropagation(),
                          W(null),
                          te(_.id),
                          De({
                            type: "seg-move",
                            segId: _.id,
                            initialX: L.clientX,
                            initialStart: _.startTime,
                            initialEnd: _.endTime,
                          }));
                      },
                      style: { left: `${ne}%`, width: `${z}%` },
                      className: `absolute top-1.5 bottom-1.5 rounded-lg border transition flex items-center justify-between px-2 cursor-grab active:cursor-grabbing ${X ? "bg-indigo-600/45 border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.35)] z-10" : "bg-indigo-500/25 border-indigo-500/50 hover:bg-indigo-500/35"}`,
                      children: [
                        s.jsx("div", {
                          "data-stop-track": "true",
                          onMouseDown: (L) => {
                            (L.stopPropagation(),
                              W(null),
                              te(_.id),
                              De({
                                type: "seg-left",
                                segId: _.id,
                                initialX: L.clientX,
                                initialStart: _.startTime,
                                initialEnd: _.endTime,
                              }));
                          },
                          className:
                            "absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-indigo-300/50 rounded-l-lg",
                        }),
                        s.jsxs("div", {
                          className:
                            "flex items-center gap-1.5 overflow-hidden pointer-events-none",
                          children: [
                            s.jsx(mc, {
                              className: "w-3.5 h-3.5 text-indigo-300 shrink-0",
                            }),
                            s.jsxs("span", {
                              className:
                                "text-[11px] font-semibold text-indigo-100 truncate",
                              children: [
                                _.scale.toFixed(1),
                                "x ·",
                                " ",
                                _.mode === "follow-cursor"
                                  ? "跟随鼠标"
                                  : "固定焦点",
                              ],
                            }),
                          ],
                        }),
                        s.jsx("div", {
                          "data-stop-track": "true",
                          onMouseDown: (L) => {
                            (L.stopPropagation(),
                              W(null),
                              te(_.id),
                              De({
                                type: "seg-right",
                                segId: _.id,
                                initialX: L.clientX,
                                initialStart: _.startTime,
                                initialEnd: _.endTime,
                              }));
                          },
                          className:
                            "absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-indigo-300/50 rounded-r-lg",
                        }),
                      ],
                    },
                    _.id,
                  );
                }),
              ],
            }),
            s.jsx("div", {
              style: { left: `${(a / de) * 100}%` },
              className:
                "absolute top-0 bottom-0 w-0.5 bg-rose-500 pointer-events-none z-30",
              children: s.jsx("div", {
                className:
                  "w-3 h-3 -ml-[5px] bg-rose-500 rotate-45 rounded-xs shadow",
              }),
            }),
          ],
        }),
      ],
    });
  },
  qf = ({
    config: u,
    hasWebcamStream: a,
    onChange: d,
    onToggleWebcamDevice: N,
  }) =>
    s.jsxs("aside", {
      className:
        "w-80 bg-[#12141a] border-l border-[#232733] flex flex-col overflow-y-auto p-4 space-y-6 select-none",
      children: [
        s.jsxs("section", {
          className: "space-y-3",
          children: [
            s.jsxs("div", {
              className: "flex items-center justify-between",
              children: [
                s.jsxs("h3", {
                  className:
                    "text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5",
                  children: [
                    s.jsx(_f, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "画布背景 (Wallpaper)",
                  ],
                }),
                s.jsx("span", {
                  className: "text-[11px] text-zinc-500",
                  children: "macOS Presets",
                }),
              ],
            }),
            s.jsx("div", {
              className: "grid grid-cols-4 gap-2",
              children: Fs.map((v) => {
                const h = u.wallpaperId === v.id,
                  I =
                    v.id === "custom-solid"
                      ? { background: u.customColor }
                      : {
                          background: `linear-gradient(${v.angle}deg, ${v.stops[0]}, ${v.stops[1]}, ${v.stops[2]})`,
                        };
                return s.jsx(
                  "button",
                  {
                    onClick: () => d({ wallpaperId: v.id }),
                    title: v.name,
                    style: I,
                    className: `h-11 rounded-lg border transition relative overflow-hidden ${h ? "border-white ring-2 ring-indigo-500/70 scale-[1.03]" : "border-white/15 hover:border-white/40"}`,
                    children: s.jsx("span", {
                      className: "sr-only",
                      children: v.name,
                    }),
                  },
                  v.id,
                );
              }),
            }),
            u.wallpaperId === "custom-solid" &&
              s.jsxs("div", {
                className:
                  "flex items-center justify-between bg-[#181b23] px-3 py-2 rounded-lg border border-[#262b38]",
                children: [
                  s.jsx("span", {
                    className: "text-xs text-zinc-300",
                    children: "自定义背景色",
                  }),
                  s.jsx("input", {
                    type: "color",
                    value: u.customColor,
                    onChange: (v) => d({ customColor: v.target.value }),
                    className:
                      "w-7 h-7 rounded cursor-pointer bg-transparent border-0",
                  }),
                ],
              }),
          ],
        }),
        s.jsxs("section", {
          className: "space-y-3 pt-2 border-t border-[#1e222d]",
          children: [
            s.jsxs("h3", {
              className:
                "text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5",
              children: [
                s.jsx(bf, { className: "w-3.5 h-3.5 text-indigo-400" }),
                "边框与比例 (Frame & Aspect)",
              ],
            }),
            s.jsx("div", {
              className:
                "grid grid-cols-5 gap-1.5 bg-[#181b23] p-1 rounded-lg border border-[#242936]",
              children: ["16:9", "9:16", "1:1", "4:3", "original"].map((v) =>
                s.jsx(
                  "button",
                  {
                    onClick: () => d({ aspectRatio: v }),
                    className: `py-1 rounded text-[11px] font-medium transition ${u.aspectRatio === v ? "bg-indigo-600 text-white shadow" : "text-zinc-400 hover:text-zinc-200"}`,
                    children: v === "original" ? "原比例" : v,
                  },
                  v,
                ),
              ),
            }),
            s.jsxs("div", {
              className: "space-y-2.5 text-xs",
              children: [
                s.jsxs("div", {
                  children: [
                    s.jsxs("div", {
                      className: "flex justify-between text-zinc-400 mb-1",
                      children: [
                        s.jsx("span", { children: "内边距 (Padding)" }),
                        s.jsxs("span", {
                          className: "font-mono text-zinc-300",
                          children: [u.padding, "px"],
                        }),
                      ],
                    }),
                    s.jsx("input", {
                      type: "range",
                      min: 0,
                      max: 160,
                      value: u.padding,
                      onChange: (v) => d({ padding: Number(v.target.value) }),
                      className: "w-full accent-indigo-500 cursor-pointer",
                    }),
                  ],
                }),
                s.jsxs("div", {
                  children: [
                    s.jsxs("div", {
                      className: "flex justify-between text-zinc-400 mb-1",
                      children: [
                        s.jsx("span", { children: "画面圆角 (Corner Radius)" }),
                        s.jsxs("span", {
                          className: "font-mono text-zinc-300",
                          children: [u.borderRadius, "px"],
                        }),
                      ],
                    }),
                    s.jsx("input", {
                      type: "range",
                      min: 0,
                      max: 44,
                      value: u.borderRadius,
                      onChange: (v) =>
                        d({ borderRadius: Number(v.target.value) }),
                      className: "w-full accent-indigo-500 cursor-pointer",
                    }),
                  ],
                }),
                s.jsxs("div", {
                  children: [
                    s.jsxs("div", {
                      className: "flex justify-between text-zinc-400 mb-1",
                      children: [
                        s.jsx("span", { children: "立体阴影 (Shadow Depth)" }),
                        s.jsxs("span", {
                          className: "font-mono text-zinc-300",
                          children: [u.shadowIntensity, "%"],
                        }),
                      ],
                    }),
                    s.jsx("input", {
                      type: "range",
                      min: 0,
                      max: 100,
                      value: u.shadowIntensity,
                      onChange: (v) =>
                        d({ shadowIntensity: Number(v.target.value) }),
                      className: "w-full accent-indigo-500 cursor-pointer",
                    }),
                  ],
                }),
              ],
            }),
            s.jsxs("div", {
              className: "grid grid-cols-2 gap-2 pt-1",
              children: [
                s.jsxs("label", {
                  className:
                    "flex items-center gap-2 text-xs text-zinc-300 bg-[#181b23] px-2.5 py-2 rounded-lg border border-[#242936] cursor-pointer",
                  children: [
                    s.jsx("input", {
                      type: "checkbox",
                      checked: u.insetBorder,
                      onChange: (v) => d({ insetBorder: v.target.checked }),
                      className: "accent-indigo-500 rounded",
                    }),
                    s.jsx("span", { children: "玻璃高光边" }),
                  ],
                }),
                s.jsxs("label", {
                  className:
                    "flex items-center gap-2 text-xs text-zinc-300 bg-[#181b23] px-2.5 py-2 rounded-lg border border-[#242936] cursor-pointer",
                  children: [
                    s.jsx("input", {
                      type: "checkbox",
                      checked: u.macosHeader,
                      onChange: (v) => d({ macosHeader: v.target.checked }),
                      className: "accent-indigo-500 rounded",
                    }),
                    s.jsx("span", { children: "macOS 顶栏" }),
                  ],
                }),
              ],
            }),
          ],
        }),
        s.jsxs("section", {
          className: "space-y-3 pt-2 border-t border-[#1e222d]",
          children: [
            s.jsxs("h3", {
              className:
                "text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5",
              children: [
                s.jsx(Hs, { className: "w-3.5 h-3.5 text-indigo-400" }),
                "弹簧物理推镜 (Spring Physics)",
              ],
            }),
            s.jsx("div", {
              className: "grid grid-cols-2 gap-1.5",
              children: Object.keys(As).map((v) =>
                s.jsx(
                  "button",
                  {
                    onClick: () => d({ springPreset: v }),
                    className: `px-2.5 py-1.5 rounded-lg border text-xs font-medium transition text-left ${u.springPreset === v ? "bg-indigo-600/25 border-indigo-500 text-indigo-200" : "bg-[#181b23] border-[#242936] text-zinc-400 hover:text-zinc-200"}`,
                    children: As[v].label,
                  },
                  v,
                ),
              ),
            }),
          ],
        }),
        s.jsxs("section", {
          className: "space-y-3 pt-2 border-t border-[#1e222d]",
          children: [
            s.jsxs("h3", {
              className:
                "text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5",
              children: [
                s.jsx(zf, { className: "w-3.5 h-3.5 text-indigo-400" }),
                "光标与点击动效 (Cursor & Ripple)",
              ],
            }),
            s.jsxs("div", {
              className: "space-y-2 text-xs",
              children: [
                s.jsxs("div", {
                  className: "flex justify-between text-zinc-400",
                  children: [
                    s.jsx("span", { children: "平滑光标大小 (Custom Cursor)" }),
                    s.jsx("span", {
                      className: "font-mono text-zinc-300",
                      children:
                        u.cursorScale === 0
                          ? "关闭"
                          : `${u.cursorScale.toFixed(1)}x`,
                    }),
                  ],
                }),
                s.jsx("input", {
                  type: "range",
                  min: 0,
                  max: 2.5,
                  step: 0.1,
                  value: u.cursorScale,
                  onChange: (v) =>
                    d({ cursorScale: parseFloat(v.target.value) }),
                  className: "w-full accent-indigo-500 cursor-pointer",
                }),
              ],
            }),
            s.jsxs("div", {
              className: "grid grid-cols-2 gap-2",
              children: [
                s.jsxs("label", {
                  className:
                    "flex items-center gap-2 text-xs text-zinc-300 bg-[#181b23] px-2.5 py-2 rounded-lg border border-[#242936] cursor-pointer",
                  children: [
                    s.jsx("input", {
                      type: "checkbox",
                      checked: u.showClickRipple,
                      onChange: (v) => d({ showClickRipple: v.target.checked }),
                      className: "accent-indigo-500 rounded",
                    }),
                    s.jsx("span", { children: "点击波纹环" }),
                  ],
                }),
                s.jsxs("label", {
                  className:
                    "flex items-center gap-2 text-xs text-zinc-300 bg-[#181b23] px-2.5 py-2 rounded-lg border border-[#242936] cursor-pointer",
                  children: [
                    s.jsx("input", {
                      type: "checkbox",
                      checked: u.smoothCursorMove,
                      onChange: (v) =>
                        d({ smoothCursorMove: v.target.checked }),
                      className: "accent-indigo-500 rounded",
                    }),
                    s.jsx("span", { children: "轨迹物理平滑" }),
                  ],
                }),
              ],
            }),
          ],
        }),
        s.jsxs("section", {
          className: "space-y-3 pt-2 border-t border-[#1e222d]",
          children: [
            s.jsxs("div", {
              className: "flex items-center justify-between",
              children: [
                s.jsxs("h3", {
                  className:
                    "text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5",
                  children: [
                    s.jsx(Cc, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "摄像头画中画 (Webcam PiP)",
                  ],
                }),
                s.jsx("button", {
                  onClick: N,
                  className: `px-2 py-0.5 rounded text-[11px] font-medium transition ${a ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-[#1c202a] text-zinc-300 border border-[#2b3140] hover:bg-[#252a37]"}`,
                  children: a ? "已开启摄像头" : "开启摄像头",
                }),
              ],
            }),
            a &&
              s.jsxs("div", {
                className: "space-y-2.5 text-xs",
                children: [
                  s.jsx("div", {
                    className:
                      "grid grid-cols-4 gap-1 bg-[#181b23] p-1 rounded-lg border border-[#242936]",
                    children: [
                      ["bottom-right", "右下"],
                      ["bottom-left", "左下"],
                      ["top-right", "右上"],
                      ["top-left", "左上"],
                    ].map(([v, h]) =>
                      s.jsx(
                        "button",
                        {
                          onClick: () => d({ webcamCorner: v }),
                          className: `py-1 rounded text-[11px] transition ${u.webcamCorner === v ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                          children: h,
                        },
                        v,
                      ),
                    ),
                  }),
                  s.jsx("div", {
                    className:
                      "grid grid-cols-3 gap-1 bg-[#181b23] p-1 rounded-lg border border-[#242936]",
                    children: [
                      ["circle", "圆形"],
                      ["rounded", "横版圆角"],
                      ["square", "方角"],
                    ].map(([v, h]) =>
                      s.jsx(
                        "button",
                        {
                          onClick: () => d({ webcamShape: v }),
                          className: `py-1 rounded text-[11px] transition ${u.webcamShape === v ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                          children: h,
                        },
                        v,
                      ),
                    ),
                  }),
                  s.jsxs("div", {
                    children: [
                      s.jsxs("div", {
                        className: "flex justify-between text-zinc-400 mb-1",
                        children: [
                          s.jsx("span", { children: "画中画尺寸" }),
                          s.jsxs("span", {
                            className: "font-mono text-zinc-300",
                            children: [u.webcamSize, "px"],
                          }),
                        ],
                      }),
                      s.jsx("input", {
                        type: "range",
                        min: 120,
                        max: 340,
                        value: u.webcamSize,
                        onChange: (v) =>
                          d({ webcamSize: Number(v.target.value) }),
                        className: "w-full accent-indigo-500 cursor-pointer",
                      }),
                    ],
                  }),
                  s.jsxs("label", {
                    className:
                      "flex items-center gap-2 text-xs text-zinc-300 bg-[#181b23] px-2.5 py-2 rounded-lg border border-[#242936] cursor-pointer",
                    children: [
                      s.jsx("input", {
                        type: "checkbox",
                        checked: u.webcamShrinkOnZoom,
                        onChange: (v) =>
                          d({ webcamShrinkOnZoom: v.target.checked }),
                        className: "accent-indigo-500 rounded",
                      }),
                      s.jsx("span", { children: "镜头放大时自动缩小避让" }),
                    ],
                  }),
                ],
              }),
          ],
        }),
        s.jsxs("section", {
          className: "space-y-2.5 pt-2 border-t border-[#1e222d]",
          children: [
            s.jsxs("h3", {
              className:
                "text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5",
              children: [
                s.jsx(Ec, { className: "w-3.5 h-3.5 text-indigo-400" }),
                "全局倍速与音频 (Speed & Audio)",
              ],
            }),
            s.jsx("div", {
              className:
                "grid grid-cols-4 gap-1.5 bg-[#181b23] p-1 rounded-lg border border-[#242936]",
              children: [1, 1.25, 1.5, 2].map((v) =>
                s.jsxs(
                  "button",
                  {
                    onClick: () => d({ playbackSpeed: v }),
                    className: `py-1 rounded text-xs font-mono transition ${u.playbackSpeed === v ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                    children: [v, "x"],
                  },
                  v,
                ),
              ),
            }),
            s.jsxs("div", {
              className: "grid grid-cols-2 gap-2 pt-1",
              children: [
                s.jsxs("label", {
                  className:
                    "flex items-center gap-2 text-xs text-zinc-300 bg-[#181b23] px-2.5 py-2 rounded-lg border border-[#242936] cursor-pointer",
                  children: [
                    s.jsx("input", {
                      type: "checkbox",
                      checked: !(u.audioMuted ?? !1),
                      onChange: (v) => d({ audioMuted: !v.target.checked }),
                      className: "accent-indigo-500 rounded",
                    }),
                    s.jsx("span", { children: "导出包含音轨" }),
                  ],
                }),
                s.jsxs("label", {
                  className:
                    "flex items-center gap-2 text-xs text-zinc-300 bg-[#181b23] px-2.5 py-2 rounded-lg border border-[#242936] cursor-pointer",
                  children: [
                    s.jsx("input", {
                      type: "checkbox",
                      checked: u.preservePitch ?? !0,
                      onChange: (v) => d({ preservePitch: v.target.checked }),
                      className: "accent-indigo-500 rounded",
                    }),
                    s.jsx("span", { children: "变速保持原声调" }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  Jf = ({
    isOpen: u,
    sources: a,
    loading: d,
    error: N,
    micEnabled: v,
    webcamEnabled: h,
    onRefresh: I,
    onToggleMic: $,
    onToggleWebcam: g,
    onSelectSourceAndRecord: F,
    onBrowserFallbackRecord: T,
    onClose: M,
  }) => {
    const [R, W] = C.useState("screen");
    if (!u) return null;
    const ce = a.filter((O) => (R === "screen" ? O.isScreen : !O.isScreen));
    return s.jsx("div", {
      className:
        "fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 select-none",
      children: s.jsxs("div", {
        className:
          "w-full max-w-3xl bg-[#14171f] border border-[#282d3e] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]",
        children: [
          s.jsxs("div", {
            className:
              "flex items-center justify-between px-6 py-4 border-b border-[#222634]",
            children: [
              s.jsxs("div", {
                children: [
                  s.jsxs("h2", {
                    className:
                      "text-base font-semibold text-zinc-100 flex items-center gap-2",
                    children: [
                      s.jsx(Mf, {
                        className: "w-4 h-4 text-rose-500 animate-pulse",
                      }),
                      "选择录制目标 (自动启用 macOS 原生鼠标点击追踪)",
                    ],
                  }),
                  s.jsx("p", {
                    className: "text-xs text-zinc-400 mt-0.5",
                    children:
                      "录制期间你在屏幕上的每次鼠标点击都会被原生 Swift 追踪器捕获并自动生成丝滑缩放镜头",
                  }),
                ],
              }),
              s.jsx("button", {
                onClick: M,
                className:
                  "p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-[#1f2430] transition",
                children: s.jsx(Ws, { className: "w-4 h-4" }),
              }),
            ],
          }),
          s.jsxs("div", {
            className:
              "flex items-center justify-between px-6 py-3 bg-[#101219] border-b border-[#1f2330]",
            children: [
              s.jsxs("div", {
                className: "flex items-center gap-2",
                children: [
                  s.jsxs("button", {
                    onClick: () => W("screen"),
                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${R === "screen" ? "bg-indigo-600 text-white" : "bg-[#1a1e29] text-zinc-400 hover:text-zinc-200"}`,
                    children: [
                      s.jsx(Tc, { className: "w-3.5 h-3.5" }),
                      "整个屏幕 (",
                      a.filter((O) => O.isScreen).length,
                      ")",
                    ],
                  }),
                  s.jsxs("button", {
                    onClick: () => W("window"),
                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${R === "window" ? "bg-indigo-600 text-white" : "bg-[#1a1e29] text-zinc-400 hover:text-zinc-200"}`,
                    children: [
                      s.jsx(Nc, { className: "w-3.5 h-3.5" }),
                      "应用窗口 (",
                      a.filter((O) => !O.isScreen).length,
                      ")",
                    ],
                  }),
                  s.jsx("button", {
                    onClick: I,
                    className:
                      "p-1.5 rounded-lg bg-[#1a1e29] hover:bg-[#232836] text-zinc-300 transition",
                    title: "刷新列表",
                    children: s.jsx(Ff, {
                      className: `w-3.5 h-3.5 ${d ? "animate-spin" : ""}`,
                    }),
                  }),
                ],
              }),
              s.jsxs("div", {
                className: "flex items-center gap-2",
                children: [
                  s.jsxs("button", {
                    onClick: $,
                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${v ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300" : "bg-[#181b24] border-[#262b38] text-zinc-400"}`,
                    children: [
                      s.jsx(bc, { className: "w-3.5 h-3.5" }),
                      v ? "麦克风已开启" : "麦克风关闭",
                    ],
                  }),
                  s.jsxs("button", {
                    onClick: g,
                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${h ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300" : "bg-[#181b24] border-[#262b38] text-zinc-400"}`,
                    children: [
                      s.jsx(Cc, { className: "w-3.5 h-3.5" }),
                      h ? "摄像头画中画开启" : "摄像头关闭",
                    ],
                  }),
                ],
              }),
            ],
          }),
          s.jsxs("div", {
            className: "p-6 overflow-y-auto flex-1",
            children: [
              N &&
                s.jsxs("div", {
                  className:
                    "mb-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start justify-between gap-4",
                  children: [
                    s.jsxs("div", {
                      className: "flex items-start gap-2.5",
                      children: [
                        s.jsx(Hf, {
                          className: "w-4 h-4 text-amber-400 shrink-0 mt-0.5",
                        }),
                        s.jsxs("div", {
                          children: [
                            s.jsxs("div", {
                              className: "font-semibold mb-1",
                              children: ["提示：", N],
                            }),
                            s.jsx("div", {
                              className: "text-amber-300/80",
                              children:
                                "若 macOS 尚未向 Electron 授予屏幕录制权限，可前往「系统设置 → 隐私与安全性 → 屏幕与系统音频录制」开启，或者点击右侧按钮使用系统级选择器。",
                            }),
                          ],
                        }),
                      ],
                    }),
                    s.jsx("button", {
                      onClick: T,
                      className:
                        "px-3 py-1.5 rounded-lg bg-amber-500 text-black font-semibold shrink-0 hover:bg-amber-400 transition",
                      children: "调用系统录制选择器",
                    }),
                  ],
                }),
              d
                ? s.jsx("div", {
                    className:
                      "h-52 flex items-center justify-center text-sm text-zinc-400",
                    children: "正在读取 macOS 桌面与窗口画面源...",
                  })
                : ce.length === 0
                  ? s.jsxs("div", {
                      className:
                        "h-52 flex flex-col items-center justify-center gap-3 text-sm text-zinc-400",
                      children: [
                        s.jsxs("span", {
                          children: [
                            "未找到可用的",
                            R === "screen" ? "屏幕" : "窗口",
                            "源",
                          ],
                        }),
                        s.jsx("button", {
                          onClick: T,
                          className:
                            "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition",
                          children: "直接调起系统屏幕选择器开始录制",
                        }),
                      ],
                    })
                  : s.jsx("div", {
                      className: "grid grid-cols-3 gap-4",
                      children: ce.map((O) =>
                        s.jsxs(
                          "button",
                          {
                            onClick: () => F(O),
                            className:
                              "group bg-[#1a1e29] hover:bg-[#222736] border border-[#2a3042] hover:border-indigo-500 rounded-xl p-2.5 text-left transition flex flex-col",
                            children: [
                              s.jsxs("div", {
                                className:
                                  "relative aspect-video bg-black rounded-lg overflow-hidden mb-2.5 border border-white/5",
                                children: [
                                  s.jsx("img", {
                                    src: O.thumbnail,
                                    alt: O.name,
                                    className:
                                      "w-full h-full object-cover group-hover:scale-[1.03] transition duration-200",
                                  }),
                                  s.jsx("div", {
                                    className:
                                      "absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/20 transition flex items-center justify-center",
                                    children: s.jsx("span", {
                                      className:
                                        "opacity-0 group-hover:opacity-100 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-semibold shadow-lg transition",
                                      children: "点击立即开始录制",
                                    }),
                                  }),
                                ],
                              }),
                              s.jsxs("div", {
                                className: "flex items-center gap-2",
                                children: [
                                  O.appIcon &&
                                    s.jsx("img", {
                                      src: O.appIcon,
                                      alt: "",
                                      className: "w-4 h-4 rounded shrink-0",
                                    }),
                                  s.jsx("span", {
                                    className:
                                      "text-xs font-medium text-zinc-200 truncate",
                                    children: O.name,
                                  }),
                                ],
                              }),
                            ],
                          },
                          O.id,
                        ),
                      ),
                    }),
            ],
          }),
        ],
      }),
    });
  },
  ep = () => {
    var L;
    const [u, a] = C.useState("display"),
      [d, N] = C.useState(!1),
      [v, h] = C.useState(!1),
      [I, $] = C.useState(!1),
      [g, F] = C.useState([]),
      [T, M] = C.useState(""),
      [R, W] = C.useState(null),
      [ce, O] = C.useState(!1),
      [V, ee] = C.useState(!1),
      [te, we] = C.useState(!1),
      [Z, ie] = C.useState(!1),
      [Ue, Pe] = C.useState(0),
      [le, De] = C.useState(0);
    C.useEffect(() => {
      ((document.body.style.background = "transparent"),
        (document.documentElement.style.background = "transparent"));
    }, []);
    const de = C.useCallback(async () => {
      var y;
      if (!((y = window.studioAPI) != null && y.getSources)) return;
      const c = await window.studioAPI.getSources();
      if (Array.isArray(c)) {
        F(c);
        const K = c.find((re) => re.isScreen);
        K && !T && M(K.id);
      }
    }, [T]);
    (C.useEffect(() => {
      de();
    }, [de]),
      C.useEffect(() => {
        var c;
        if ((c = window.studioAPI) != null && c.onAreaSelected)
          return window.studioAPI.onAreaSelected((y) => {
            y && W(y);
          });
      }, []),
      C.useEffect(() => {
        var c;
        if ((c = window.studioAPI) != null && c.onMouseEvent)
          return window.studioAPI.onMouseEvent((y) => {
            y.type === "down" && De((K) => K + 1);
          });
      }, []),
      C.useEffect(() => {
        if (!Z) {
          Pe(0);
          return;
        }
        const c = window.setInterval(() => Pe((y) => y + 1), 1e3);
        return () => clearInterval(c);
      }, [Z]),
      C.useEffect(() => {
        var y;
        const c = !Z && (ce || V || te);
        (y = window.studioAPI) == null || y.setHudExpanded(c);
      }, [Z, ce, V, te]));
    const ge = async (c) => {
        var y, K, re;
        if ((a(c), O(!1), ee(!1), we(!1), c === "display")) {
          (W(null),
            await ((y = window.studioAPI) == null ? void 0 : y.clearMask()));
          const fe = g.find((ye) => ye.isScreen);
          fe && M(fe.id);
        } else
          c === "window"
            ? (W(null),
              await ((K = window.studioAPI) == null ? void 0 : K.clearMask()),
              await de(),
              O(!0))
            : c === "area"
              ? await ((re = window.studioAPI) == null
                  ? void 0
                  : re.openAreaSelector(null))
              : c === "device" && ee(!0);
      },
      ze = async () => {
        var re;
        (O(!1), ee(!1), we(!1), De(0), ie(!0));
        const c = g.find((fe) => fe.isScreen),
          y =
            u === "window" && T
              ? g.find((fe) => fe.id === T) || c
              : c || g.find((fe) => fe.id === T),
          K = (y == null ? void 0 : y.id) || T;
        await ((re = window.studioAPI) == null
          ? void 0
          : re.hudStartRecord({
              mode: u,
              sourceId: K,
              displayId: y == null ? void 0 : y.displayId,
              windowId: y == null ? void 0 : y.windowId,
              windowName:
                (y != null && y.isScreen) || y == null ? void 0 : y.name,
              bounds:
                y && y.screenWidth > 0 && y.screenHeight > 0
                  ? {
                      x: y.boundsX ?? 0,
                      y: y.boundsY ?? 0,
                      width: y.screenWidth,
                      height: y.screenHeight,
                      scaleFactor: y.scaleFactor ?? 2,
                    }
                  : null,
              areaCrop: u === "area" || u === "device" ? R : null,
              cameraEnabled: d,
              micEnabled: v,
              systemAudioEnabled: I,
            }));
      },
      ve = async () => {
        var c, y;
        (ie(!1),
          await ((c = window.studioAPI) == null ? void 0 : c.clearMask()),
          await ((y = window.studioAPI) == null ? void 0 : y.hudStopRecord()));
      },
      $e = g.filter((c) => !c.isScreen),
      rt =
        ((L = $e.find((c) => c.id === T)) == null ? void 0 : L.name) ||
        "选择窗口",
      _ = (c) => {
        const y = Math.floor(c / 60)
            .toString()
            .padStart(2, "0"),
          K = (c % 60).toString().padStart(2, "0");
        return `${y}:${K}`;
      },
      ne = C.useRef({ active: !1, moved: !1, lastScreenX: 0, lastScreenY: 0 });
    C.useEffect(() => {
      const c = (K) => {
          var ye;
          if (!ne.current.active) return;
          const re = K.screenX - ne.current.lastScreenX,
            fe = K.screenY - ne.current.lastScreenY;
          (Math.abs(re) > 1 || Math.abs(fe) > 1) &&
            ((ne.current.moved = !0),
            (ne.current.lastScreenX = K.screenX),
            (ne.current.lastScreenY = K.screenY),
            (ye = window.studioAPI) == null || ye.moveHud(re, fe));
        },
        y = () => {
          ne.current.active = !1;
        };
      return (
        window.addEventListener("mousemove", c),
        window.addEventListener("mouseup", y),
        () => {
          (window.removeEventListener("mousemove", c),
            window.removeEventListener("mouseup", y));
        }
      );
    }, []);
    const z = (c) => {
        c.button === 0 &&
          (ne.current = {
            active: !0,
            moved: !1,
            lastScreenX: c.screenX,
            lastScreenY: c.screenY,
          });
      },
      X = (c) => {
        ne.current.moved &&
          (c.stopPropagation(), c.preventDefault(), (ne.current.moved = !1));
      };
    return Z
      ? s.jsx("div", {
          className:
            "w-screen h-screen flex items-end justify-center select-none bg-transparent overflow-hidden",
          children: s.jsxs("div", {
            onMouseDown: z,
            onClickCapture: X,
            className:
              "h-[68px] w-full px-5 rounded-2xl bg-[#323236]/95 backdrop-blur-2xl border border-rose-500/40 flex items-center justify-between text-zinc-100 cursor-grab active:cursor-grabbing",
            children: [
              s.jsxs("div", {
                className: "flex items-center gap-3",
                children: [
                  s.jsx("span", {
                    className: "w-3 h-3 rounded-full bg-rose-500 animate-ping",
                  }),
                  s.jsxs("span", {
                    className: "text-xs font-semibold text-white",
                    children: [
                      "正在录制 (",
                      u.toUpperCase(),
                      R ? ` · ${R.pxW}×${R.pxH}` : "",
                      ")",
                    ],
                  }),
                  s.jsx("span", {
                    className:
                      "text-xs font-mono bg-black/40 px-2.5 py-1 rounded-lg text-rose-300 border border-white/10",
                    children: _(Ue),
                  }),
                  s.jsxs("span", {
                    className:
                      "text-xs text-zinc-300 flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg",
                    children: [
                      s.jsx(Pf, { className: "w-3.5 h-3.5 text-amber-400" }),
                      "已捕获 ",
                      le,
                      " 次点击自动缩放",
                    ],
                  }),
                ],
              }),
              s.jsx("div", {
                className: "flex items-center gap-2.5 app-no-drag",
                children: s.jsxs("button", {
                  onClick: ve,
                  className:
                    "h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-2 transition",
                  children: [
                    s.jsx(Pc, { className: "w-3.5 h-3.5 fill-white" }),
                    s.jsx("span", { children: "完成并停止录制 (Stop)" }),
                  ],
                }),
              }),
            ],
          }),
        })
      : s.jsxs("div", {
          className:
            "w-screen h-screen flex flex-col justify-end items-center select-none bg-transparent overflow-hidden",
          children: [
            ce &&
              s.jsx("div", {
                className:
                  "mb-2 w-[520px] max-h-44 overflow-y-auto bg-[#2b2b2e]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-3 grid grid-cols-3 gap-2.5 app-no-drag",
                children:
                  $e.length === 0
                    ? s.jsx("div", {
                        className:
                          "col-span-3 text-center py-6 text-xs text-zinc-300",
                        children:
                          "未检测到独立窗口，请先打开目标应用或使用 Display / Area 模式",
                      })
                    : $e.map((c) =>
                        s.jsxs(
                          "button",
                          {
                            onClick: () => {
                              (M(c.id), O(!1));
                            },
                            className: `p-2 rounded-xl border text-left transition flex flex-col gap-1.5 ${T === c.id ? "bg-white/15 border-white/50" : "bg-black/25 border-white/10 hover:border-white/30"}`,
                            children: [
                              s.jsx("img", {
                                src: c.thumbnail,
                                alt: c.name,
                                className:
                                  "w-full h-16 object-cover rounded-lg bg-black",
                              }),
                              s.jsx("span", {
                                className:
                                  "text-[11px] text-zinc-100 truncate font-medium",
                                children: c.name,
                              }),
                            ],
                          },
                          c.id,
                        ),
                      ),
              }),
            V &&
              s.jsxs("div", {
                className:
                  "mb-2 w-80 bg-[#2b2b2e]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-2.5 flex flex-col gap-1 app-no-drag",
                children: [
                  s.jsx("div", {
                    className:
                      "text-[11px] text-zinc-400 px-2.5 py-1 font-medium",
                    children: "选择移动设备画幅框选录制 (Device Frame Area)",
                  }),
                  [
                    { label: "iPhone 16 Pro (9:16 竖屏)", w: 430, h: 764 },
                    { label: "iPad Air (4:3 平板)", w: 820, h: 615 },
                    { label: "社交媒体方形 (1:1)", w: 680, h: 680 },
                  ].map((c) =>
                    s.jsxs(
                      "button",
                      {
                        onClick: async () => {
                          var y;
                          (ee(!1),
                            await ((y = window.studioAPI) == null
                              ? void 0
                              : y.openAreaSelector({ w: c.w, h: c.h })));
                        },
                        className:
                          "flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10 text-xs text-zinc-100 transition",
                        children: [
                          s.jsx("span", { children: c.label }),
                          s.jsxs("span", {
                            className: "text-[11px] font-mono text-zinc-400",
                            children: [c.w, "×", c.h],
                          }),
                        ],
                      },
                      c.label,
                    ),
                  ),
                ],
              }),
            te &&
              s.jsxs("div", {
                className:
                  "mb-2 w-72 bg-[#2b2b2e]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-3 text-xs text-zinc-200 space-y-2 app-no-drag",
                children: [
                  s.jsxs("div", {
                    className: "flex items-center justify-between py-1",
                    children: [
                      s.jsx("span", {
                        children: "原生 Swift 鼠标点击自动缩放",
                      }),
                      s.jsxs("span", {
                        className:
                          "text-emerald-400 flex items-center gap-1 font-medium",
                        children: [
                          s.jsx(Mc, { className: "w-3.5 h-3.5" }),
                          " 已启用",
                        ],
                      }),
                    ],
                  }),
                  s.jsxs("div", {
                    className:
                      "flex items-center justify-between py-1 border-t border-white/10",
                    children: [
                      s.jsx("span", { children: "最高帧率目标" }),
                      s.jsx("span", {
                        className: "font-mono text-zinc-300",
                        children: "60 FPS",
                      }),
                    ],
                  }),
                  s.jsx("button", {
                    onClick: () => {
                      var c;
                      return (c = window.studioAPI) == null
                        ? void 0
                        : c.closeHud(!0);
                    },
                    className:
                      "w-full mt-1 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-center text-zinc-100 font-medium transition",
                    children: "返回主编辑器窗口",
                  }),
                ],
              }),
            s.jsxs("div", {
              onMouseDown: z,
              onClickCapture: X,
              className:
                "h-[68px] w-full px-3.5 rounded-2xl bg-[#48484b]/95 backdrop-blur-2xl border border-white/15 flex items-center justify-between text-zinc-100 whitespace-nowrap cursor-grab active:cursor-grabbing",
              children: [
                s.jsx("button", {
                  onClick: () => {
                    var c;
                    return (c = window.studioAPI) == null
                      ? void 0
                      : c.closeHud(!0);
                  },
                  title: "关闭悬浮录制条并返回编辑器",
                  className:
                    "w-7 h-7 rounded-full bg-white hover:bg-zinc-200 text-[#333] flex items-center justify-center transition app-no-drag shrink-0",
                  children: s.jsx(Ws, { className: "w-4 h-4 stroke-[2.8]" }),
                }),
                s.jsx("div", { className: "h-8 w-px bg-white/15 shrink-0" }),
                s.jsxs("div", {
                  className: "flex items-center gap-1 app-no-drag shrink-0",
                  children: [
                    s.jsxs("button", {
                      onClick: () => ge("display"),
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "display" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(Tc, { className: "w-4 h-4 stroke-[2]" }),
                        s.jsx("span", {
                          className: "text-[11px] font-medium leading-none",
                          children: "Display",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => ge("window"),
                      title: u === "window" ? rt : "选择单个应用窗口录制",
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "window" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(Nc, { className: "w-4 h-4 stroke-[2]" }),
                        s.jsx("span", {
                          className: "text-[11px] font-medium leading-none",
                          children: "Window",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => ge("area"),
                      title: R
                        ? `已框选区域: ${R.pxW}×${R.pxH}`
                        : "在桌面上拖拽框选自定义区域录制",
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "area" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(Of, { className: "w-4 h-4 stroke-[2]" }),
                        s.jsx("span", {
                          className: "text-[11px] font-medium leading-none",
                          children: "Area",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => ge("device"),
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "device" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(Wf, { className: "w-4 h-4 stroke-[2]" }),
                        s.jsx("span", {
                          className: "text-[11px] font-medium leading-none",
                          children: "Device",
                        }),
                      ],
                    }),
                  ],
                }),
                s.jsx("div", { className: "h-8 w-px bg-white/15 shrink-0" }),
                s.jsxs("div", {
                  className: "flex items-center gap-1 app-no-drag shrink-0",
                  children: [
                    s.jsxs("button", {
                      onClick: () => N((c) => !c),
                      className: `px-2.5 py-2 rounded-xl flex items-center gap-1.5 text-xs font-medium transition ${d ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-zinc-100"}`,
                      children: [
                        d
                          ? s.jsx(zc, {
                              className: "w-4 h-4 text-emerald-400 shrink-0",
                            })
                          : s.jsx(Bf, {
                              className: "w-4 h-4 text-zinc-400 shrink-0",
                            }),
                        s.jsx("span", {
                          children: d ? "Camera On" : "No camera",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => h((c) => !c),
                      className: `px-2.5 py-2 rounded-xl flex items-center gap-1.5 text-xs font-medium transition ${v ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-zinc-100"}`,
                      children: [
                        v
                          ? s.jsx(bc, {
                              className: "w-4 h-4 text-emerald-400 shrink-0",
                            })
                          : s.jsx(Tf, {
                              className: "w-4 h-4 text-zinc-400 shrink-0",
                            }),
                        s.jsx("span", {
                          children: v ? "Mic On" : "No microphone",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => $((c) => !c),
                      className: `px-2.5 py-2 rounded-xl flex items-center gap-1.5 text-xs font-medium transition ${I ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-zinc-100"}`,
                      children: [
                        I
                          ? s.jsx(Xf, {
                              className: "w-4 h-4 text-emerald-400 shrink-0",
                            })
                          : s.jsx(Yf, {
                              className: "w-4 h-4 text-zinc-400 shrink-0",
                            }),
                        s.jsx("span", {
                          children: I ? "Audio On" : "No system audio",
                        }),
                      ],
                    }),
                  ],
                }),
                s.jsx("div", { className: "h-8 w-px bg-white/15 shrink-0" }),
                s.jsxs("div", {
                  className: "flex items-center gap-1.5 app-no-drag shrink-0",
                  children: [
                    s.jsxs("button", {
                      onClick: () => we((c) => !c),
                      className:
                        "p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/10 flex items-center gap-0.5 transition shrink-0",
                      title: "录制设置",
                      children: [
                        s.jsx($f, { className: "w-4 h-4 shrink-0" }),
                        s.jsx(Nf, { className: "w-3 h-3 shrink-0" }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: ze,
                      className:
                        "h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition",
                      children: [
                        s.jsx("span", {
                          className:
                            "w-2.5 h-2.5 rounded-full bg-white shrink-0",
                        }),
                        s.jsx("span", { children: "Record" }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
  },
  tp = () => {
    const u = C.useMemo(() => {
        const g = window.location.hash || "",
          F = g.indexOf("?"),
          T = window.innerWidth || 1470,
          M = window.innerHeight || 956;
        if (F !== -1) {
          const ce = new URLSearchParams(g.slice(F + 1)),
            O = Number(ce.get("w")) || 800,
            V = Number(ce.get("h")) || 600;
          return {
            x: Math.round((T - O) / 2),
            y: Math.round((M - V) / 2),
            w: O,
            h: V,
          };
        }
        const R = Math.round(T * 0.56),
          W = Math.round(M * 0.58);
        return {
          x: Math.round((T - R) / 2),
          y: Math.round((M - W) / 2),
          w: R,
          h: W,
        };
      }, []),
      [a, d] = C.useState(u),
      [N, v] = C.useState(null),
      h = C.useRef({ mouseX: 0, mouseY: 0, x: 0, y: 0, w: 0, h: 0 });
    C.useEffect(() => {
      ((document.body.style.background = "transparent"),
        (document.documentElement.style.background = "transparent"));
      const g = (F) => {
        var T;
        F.key === "Escape"
          ? (T = window.studioAPI) == null || T.confirmArea(null)
          : F.key === "Enter" && I();
      };
      return (
        window.addEventListener("keydown", g),
        () => window.removeEventListener("keydown", g)
      );
    });
    const I = () => {
        var M;
        const g = Math.max(1, window.innerWidth),
          F = Math.max(1, window.innerHeight),
          T = {
            x: Number((a.x / g).toFixed(4)),
            y: Number((a.y / F).toFixed(4)),
            w: Number((a.w / g).toFixed(4)),
            h: Number((a.h / F).toFixed(4)),
            pxW: Math.round(a.w),
            pxH: Math.round(a.h),
          };
        (M = window.studioAPI) == null || M.confirmArea(T);
      },
      $ = () => {
        var g;
        (g = window.studioAPI) == null || g.confirmArea(null);
      };
    return (
      C.useEffect(() => {
        if (!N) return;
        const g = (T) => {
            const M = T.clientX - h.current.mouseX,
              R = T.clientY - h.current.mouseY,
              W = window.innerWidth,
              ce = window.innerHeight;
            if (N === "draw") {
              const O = Math.min(h.current.mouseX, T.clientX),
                V = Math.min(h.current.mouseY, T.clientY),
                ee = Math.max(120, Math.abs(T.clientX - h.current.mouseX)),
                te = Math.max(90, Math.abs(T.clientY - h.current.mouseY));
              d({ x: O, y: V, w: ee, h: te });
            } else if (N === "move") {
              const O = Math.max(0, Math.min(W - h.current.w, h.current.x + M)),
                V = Math.max(0, Math.min(ce - h.current.h, h.current.y + R));
              d((ee) => ({ ...ee, x: O, y: V }));
            } else if (N === "se") {
              const O = Math.max(
                  140,
                  Math.min(W - h.current.x, h.current.w + M),
                ),
                V = Math.max(100, Math.min(ce - h.current.y, h.current.h + R));
              d((ee) => ({ ...ee, w: O, h: V }));
            } else if (N === "nw") {
              const O = Math.max(
                  0,
                  Math.min(h.current.x + h.current.w - 140, h.current.x + M),
                ),
                V = Math.max(
                  0,
                  Math.min(h.current.y + h.current.h - 100, h.current.y + R),
                ),
                ee = h.current.w - (O - h.current.x),
                te = h.current.h - (V - h.current.y);
              d({ x: O, y: V, w: ee, h: te });
            } else if (N === "ne") {
              const O = Math.max(
                  0,
                  Math.min(h.current.y + h.current.h - 100, h.current.y + R),
                ),
                V = Math.max(140, Math.min(W - h.current.x, h.current.w + M)),
                ee = h.current.h - (O - h.current.y);
              d((te) => ({ ...te, y: O, w: V, h: ee }));
            } else if (N === "sw") {
              const O = Math.max(
                  0,
                  Math.min(h.current.x + h.current.w - 140, h.current.x + M),
                ),
                V = h.current.w - (O - h.current.x),
                ee = Math.max(100, Math.min(ce - h.current.y, h.current.h + R));
              d((te) => ({ ...te, x: O, w: V, h: ee }));
            }
          },
          F = () => v(null);
        return (
          window.addEventListener("mousemove", g),
          window.addEventListener("mouseup", F),
          () => {
            (window.removeEventListener("mousemove", g),
              window.removeEventListener("mouseup", F));
          }
        );
      }, [N]),
      s.jsxs("div", {
        onMouseDown: (g) => {
          g.target.dataset.handle ||
            ((h.current = {
              mouseX: g.clientX,
              mouseY: g.clientY,
              x: g.clientX,
              y: g.clientY,
              w: 0,
              h: 0,
            }),
            v("draw"));
        },
        className: "fixed inset-0 cursor-crosshair select-none overflow-hidden",
        children: [
          s.jsx("div", {
            className:
              "fixed top-6 left-1/2 -translate-x-1/2 z-30 bg-[#1e1e22]/90 backdrop-blur-xl border border-white/20 px-4 py-2 rounded-full text-xs text-zinc-100 shadow-2xl pointer-events-none flex items-center gap-2",
            children: s.jsx("span", {
              children:
                "拖拽画面任意位置重新拉框 · 拖动四角调整大小 · 按 Enter 确认选区",
            }),
          }),
          s.jsxs("div", {
            "data-handle": "move",
            onMouseDown: (g) => {
              (g.stopPropagation(),
                (h.current = { mouseX: g.clientX, mouseY: g.clientY, ...a }),
                v("move"));
            },
            style: {
              left: a.x,
              top: a.y,
              width: a.w,
              height: a.h,
              boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.56)",
            },
            className:
              "absolute border-2 border-dashed border-white rounded-xl cursor-move flex items-center justify-center",
            children: [
              s.jsxs("div", {
                "data-handle": "true",
                onMouseDown: (g) => g.stopPropagation(),
                className:
                  "bg-[#252529]/95 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-2.5 shadow-2xl flex items-center gap-3 cursor-default",
                children: [
                  s.jsxs("div", {
                    className:
                      "flex items-center gap-1.5 text-xs font-mono text-white",
                    children: [
                      s.jsx(Rf, { className: "w-3.5 h-3.5 text-indigo-400" }),
                      s.jsxs("span", {
                        children: [
                          Math.round(a.w),
                          " × ",
                          Math.round(a.h),
                          " px",
                        ],
                      }),
                    ],
                  }),
                  s.jsx("div", { className: "h-4 w-px bg-white/15" }),
                  s.jsx("div", {
                    className: "flex items-center gap-1 text-[11px]",
                    children: [
                      { label: "16:9", r: 16 / 9 },
                      { label: "9:16", r: 9 / 16 },
                      { label: "1:1", r: 1 },
                    ].map((g) =>
                      s.jsx(
                        "button",
                        {
                          onClick: () => {
                            const F = Math.round(a.w / g.r);
                            d((T) => ({
                              ...T,
                              h: Math.min(window.innerHeight - 40, F),
                            }));
                          },
                          className:
                            "px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-zinc-200 transition",
                          children: g.label,
                        },
                        g.label,
                      ),
                    ),
                  }),
                  s.jsx("div", { className: "h-4 w-px bg-white/15" }),
                  s.jsxs("button", {
                    onClick: I,
                    className:
                      "px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 shadow transition",
                    children: [
                      s.jsx(Mc, { className: "w-3.5 h-3.5" }),
                      "确认区域",
                    ],
                  }),
                  s.jsx("button", {
                    onClick: $,
                    className:
                      "p-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 transition",
                    title: "取消 (Esc)",
                    children: s.jsx(Ws, { className: "w-3.5 h-3.5" }),
                  }),
                ],
              }),
              ["nw", "ne", "sw", "se"].map((g) => {
                const F =
                  g === "nw"
                    ? "-top-2 -left-2 cursor-nwse-resize"
                    : g === "ne"
                      ? "-top-2 -right-2 cursor-nesw-resize"
                      : g === "sw"
                        ? "-bottom-2 -left-2 cursor-nesw-resize"
                        : "-bottom-2 -right-2 cursor-nwse-resize";
                return s.jsx(
                  "div",
                  {
                    "data-handle": g,
                    onMouseDown: (T) => {
                      (T.stopPropagation(),
                        (h.current = {
                          mouseX: T.clientX,
                          mouseY: T.clientY,
                          ...a,
                        }),
                        v(g));
                    },
                    className: `absolute w-4 h-4 rounded-full bg-white border-2 border-indigo-600 shadow ${F}`,
                  },
                  g,
                );
              }),
            ],
          }),
        ],
      })
    );
  },
  np = () => {
    C.useEffect(() => {
      ((document.body.style.background = "transparent"),
        (document.documentElement.style.background = "transparent"));
    }, []);
    const u = C.useMemo(() => {
      const a = window.location.hash || "",
        d = a.indexOf("?"),
        N = d !== -1 ? new URLSearchParams(a.slice(d + 1)) : null,
        v = Number((N == null ? void 0 : N.get("x")) ?? 0.15),
        h = Number((N == null ? void 0 : N.get("y")) ?? 0.15),
        I = Number((N == null ? void 0 : N.get("w")) ?? 0.7),
        $ = Number((N == null ? void 0 : N.get("h")) ?? 0.7);
      return {
        left: `${(v * 100).toFixed(2)}%`,
        top: `${(h * 100).toFixed(2)}%`,
        width: `${(I * 100).toFixed(2)}%`,
        height: `${($ * 100).toFixed(2)}%`,
      };
    }, []);
    return s.jsx("div", {
      className:
        "fixed inset-0 pointer-events-none overflow-hidden select-none",
      children: s.jsx("div", {
        style: {
          left: u.left,
          top: u.top,
          width: u.width,
          height: u.height,
          boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.52)",
        },
        className: "absolute rounded-lg border border-dashed border-white/65",
      }),
    });
  },
  rp = {
    wallpaperId: "sequoia-twilight",
    customColor: "#1e1b4b",
    padding: 68,
    borderRadius: 20,
    shadowIntensity: 78,
    insetBorder: !0,
    macosHeader: !0,
    aspectRatio: "16:9",
    springPreset: "smooth",
    playbackSpeed: 1,
    cursorScale: 1.4,
    showClickRipple: !0,
    smoothCursorMove: !0,
    motionBlur: !0,
    audioMuted: !1,
    preservePitch: !0,
    webcamEnabled: !1,
    webcamCorner: "bottom-right",
    webcamShape: "circle",
    webcamSize: 210,
    webcamShrinkOnZoom: !0,
  };
function lp() {
  var N;
  const u = !!((N = window.studioAPI) != null && N.isDesktopApp),
    [a, d] = C.useState(() => window.location.hash || "#studio");
  if (
    (C.useEffect(() => {
      const v = () => d(window.location.hash || "#studio");
      return (
        window.addEventListener("hashchange", v),
        () => window.removeEventListener("hashchange", v)
      );
    }, []),
    u)
  ) {
    if (a.startsWith("#hud")) return s.jsx(ep, {});
    if (a.startsWith("#area")) return s.jsx(tp, {});
    if (a.startsWith("#mask")) return s.jsx(np, {});
  }
  return s.jsx(op, {});
}
function op() {
  var rl, Xl, ll, ol, il, sl, Yl, Ql;
  const u = C.useMemo(() => hc(), []),
    [a, d] = C.useState(rp),
    [N, v] = C.useState(!0),
    [h, I] = C.useState(null),
    [$, g] = C.useState(null),
    F = C.useRef(null);
  F.current = $;
  const [T, M] = C.useState(u.duration),
    [R, W] = C.useState(0),
    [ce, O] = C.useState(0),
    [V, ee] = C.useState(u.duration),
    [te, we] = C.useState(!0),
    [Z, ie] = C.useState(() => [
      { id: "clip-initial", startTime: 0, endTime: u.duration, speed: 1 },
    ]),
    [Ue, Pe] = C.useState(null),
    [le, De] = C.useState(u.mouseEvents),
    [de, ge] = C.useState(u.zoomSegments),
    [ze, ve] = C.useState(
      ((rl = u.zoomSegments[0]) == null ? void 0 : rl.id) || null,
    ),
    [$e, rt] = C.useState(!1),
    [_, ne] = C.useState([]),
    [z, X] = C.useState(!1),
    [L, c] = C.useState(null),
    [y, K] = C.useState(!1),
    [re, fe] = C.useState(!1),
    [ye, Te] = C.useState(0),
    [Fe, Ve] = C.useState(0),
    [pe, lt] = C.useState(!1),
    [qe, We] = C.useState(0),
    [Ye, wt] = C.useState({
      hasNativeTracker: !!((Xl = window.studioAPI) != null && Xl.isDesktopApp),
      desktopAppInstalled: !!(
        (ll = window.studioAPI) != null && ll.isDesktopApp
      ),
    }),
    [jt, Re] = C.useState(
      "已加载交互演示工程 — 可直接播放体验弹簧缩放，或点击左上角「新录制」捕获真实屏幕与全局鼠标点击",
    ),
    qt = C.useRef(null),
    B = C.useRef(null),
    ht = C.useRef(null),
    Et = C.useRef(null),
    fn = C.useRef(null),
    kn = C.useRef([]),
    Sn = C.useRef([]),
    Nn = C.useRef(0),
    or = C.useRef(0),
    On = C.useRef(void 0),
    Jt = C.useRef(!1),
    ir = C.useRef(null),
    Pn = C.useRef(null),
    Cn = C.useRef(null),
    $n = C.useRef(null),
    en = C.useRef(yc()),
    qr = C.useRef(null),
    _t = C.useRef(0);
  _t.current = R;
  const bt = C.useRef(te);
  bt.current = te;
  const dt = C.useRef(0),
    Vt = C.useRef(null),
    Hn = C.useRef(0),
    Wn = C.useCallback((w) => {
      d((E) => ({ ...E, ...w }));
    }, []),
    tn = C.useCallback(async () => {
      if (Et.current) {
        (Et.current.getTracks().forEach((w) => w.stop()),
          (Et.current = null),
          ht.current && (ht.current.srcObject = null),
          Wn({ webcamEnabled: !1 }));
        return;
      }
      try {
        const w = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: !1,
        });
        ((Et.current = w),
          ht.current && ((ht.current.srcObject = w), await ht.current.play()),
          Wn({ webcamEnabled: !0 }));
      } catch (w) {
        Re(
          `摄像头开启失败: ${(w == null ? void 0 : w.message) || "请检查权限"}`,
        );
      }
    }, [Wn]);
  (C.useEffect(() => {
    var A, se;
    ((A = window.studioAPI) != null && A.isDesktopApp) ||
      fetch("../api/info")
        .then((H) => (H.ok ? H.json() : null))
        .then((H) => {
          H &&
            typeof H == "object" &&
            wt({
              hasNativeTracker: !!H.hasNativeTracker,
              desktopAppInstalled: !!H.desktopAppInstalled,
            });
        })
        .catch(() => {});
    const w =
        (se = window.studioAPI) != null && se.onMouseEvent
          ? window.studioAPI.onMouseEvent((H) => {
              H.type === "down" && Ve((je) => je + 1);
            })
          : void 0,
      E = () => {
        var H;
        Jt.current &&
          ((H = window.studioAPI) != null && H.stopMouseTracker
            ? window.studioAPI.stopMouseTracker().catch(() => {})
            : fetch("../api/tracker/stop", {
                method: "POST",
                keepalive: !0,
              }).catch(() => {}));
      };
    return (
      window.addEventListener("beforeunload", E),
      () => {
        var H;
        (w == null || w(),
          window.removeEventListener("beforeunload", E),
          E(),
          (H = Pn.current) == null || H.abort());
      }
    );
  }, []),
    C.useEffect(() => {
      if (!re) {
        Te(0);
        return;
      }
      const w = window.setInterval(() => {
        Te((E) => E + 1);
      }, 1e3);
      return () => clearInterval(w);
    }, [re]));
  const Mn = C.useCallback(() => {
      const w = Number(_t.current.toFixed(2)),
        E = Z.find((H) => w > H.startTime + 0.25 && w < H.endTime - 0.25);
      if (!E) {
        Re(
          "请先将红色播放指针移动到片段中间位置（距离边缘大于 0.25 秒）再执行切分",
        );
        return;
      }
      const A = { ...E, endTime: w },
        se = {
          id: `clip-${Date.now()}-${Math.round(w * 100)}`,
          startTime: w,
          endTime: E.endTime,
          speed: E.speed,
          deleted: E.deleted,
        };
      (ie((H) =>
        H.flatMap((je) => (je.id === E.id ? [A, se] : [je])).sort(
          (je, Ee) => je.startTime - Ee.startTime,
        ),
      ),
        ve(null),
        Pe(se.id),
        Re(
          `已在 ${w.toFixed(2)}s 处切分视频！现在可在下方工具栏为切出的片段单独设置 0.5x~4x 倍速或跳过该段`,
        ));
    }, [Z]),
    Hl = C.useCallback((w, E) => {
      ie((A) => A.map((se) => (se.id === w ? { ...se, ...E } : se)));
    }, []),
    Wl = C.useCallback((w) => {
      ie((E) => E.map((A) => (A.id === w ? { ...A, deleted: !A.deleted } : A)));
    }, []),
    Ul = C.useCallback(() => {
      (ie([
        { id: `clip-reset-${Date.now()}`, startTime: 0, endTime: T, speed: 1 },
      ]),
        Pe(null),
        Re("已合并还原所有切分片段"));
    }, [T]);
  (C.useEffect(() => {
    const w = (E) => {
      var A;
      ["INPUT", "TEXTAREA"].includes(
        (A = E.target) == null ? void 0 : A.tagName,
      ) ||
        (E.code === "Space"
          ? (E.preventDefault(),
            we((se) => {
              const H = !se;
              return (
                (bt.current = H),
                !N &&
                  B.current &&
                  (H ? B.current.play().catch(() => {}) : B.current.pause()),
                H
              );
            }))
          : E.code === "KeyS" && !E.metaKey && !E.ctrlKey
            ? (E.preventDefault(), Mn())
            : (E.code === "Backspace" || E.code === "Delete") &&
              ze &&
              (ge((se) => se.filter((H) => H.id !== ze)), ve(null)));
    };
    return (
      window.addEventListener("keydown", w),
      () => window.removeEventListener("keydown", w)
    );
  }, [ze, Mn, N]),
    C.useEffect(() => {
      let w = 0,
        E = 0,
        A = !1,
        se = performance.now(),
        H = se,
        je = 0,
        Ee = null,
        ke = 0,
        _e = !1,
        Se = null;
      const Be = Hn ? ++Hn.current : 1,
        Ke = () => A || (Hn ? Hn.current !== Be : !1),
        q = Ds(Z, ce, V, a.playbackSpeed),
        Ae = (me, Ie, Xe, Qe) => {
          Se && (Se(), (Se = null));
          try {
            me.paused || me.pause();
          } catch {}
          ((Ee = Ie), (ke = Qe), (_e = !1));
          let ft = 0;
          const Je = () => {
              if (Ke() || Ee !== Ie) return;
              const Le = me.requestVideoFrameCallback;
              if (typeof Le == "function")
                try {
                  ((ft = Le.call(me, () => {
                    Ee === Ie && (_e = !0);
                  })),
                    window.setTimeout(() => {
                      Ee === Ie &&
                        !me.seeking &&
                        me.readyState >= 2 &&
                        (_e = !0);
                    }, 28));
                  return;
                } catch {}
              _e = !0;
            },
            xe = () => {
              Ee === Ie && (_e = !0);
            };
          (me.addEventListener("seeked", Je, { once: !0 }),
            me.addEventListener("error", xe, { once: !0 }),
            (Se = () => {
              (me.removeEventListener("seeked", Je),
                me.removeEventListener("error", xe));
              const Le = me.cancelVideoFrameCallback;
              if (ft && typeof Le == "function")
                try {
                  Le.call(me, ft);
                } catch {}
            }));
          try {
            (Math.abs(me.playbackRate - Xe) > 0.01 && (me.playbackRate = Xe),
              (me.currentTime = Ie));
          } catch {
            _e = !0;
          }
        },
        Ne = (me) => {
          if (Ke()) return;
          const Ie = (me - se) / 1e3,
            Xe = Math.min(0.05, Math.max(0.004, Ie > 0 ? Ie : 0.016));
          se = me;
          let Qe = _t.current;
          if (((typeof bt < "u" ? bt.current : te) || pe) && !re) {
            const Ce = !N && B.current ? B.current : null;
            if (Ce && Ee !== null) {
              const Yt = me - ke;
              if (!(
                (_e &&
                  !Ce.seeking &&
                  Ce.readyState >= 2 &&
                  Math.abs(Ce.currentTime - Ee) < 0.25) ||
                Yt >= 800
              )) {
                pe && (je += Xe * 1e3);
                return;
              }
              (Se && (Se(), (Se = null)),
                (Ee = null),
                (_e = !1),
                Ce.paused && Ce.play().catch(() => {}));
            }
            const gt = Zo(q, dt ? dt.current : 0);
            if (
              Ce &&
              gt.slice &&
              Ce.currentTime >= gt.slice.sourceEnd - 0.025
            ) {
              const Yt = gt.sliceIndex + 1;
              if (Yt < q.slices.length) {
                const Nt = q.slices[Yt];
                if (
                  (dt && (dt.current = Nt.outputStart),
                  (Qe = Nt.sourceStart),
                  (_t.current = Qe),
                  W(Qe),
                  Math.abs(Nt.sourceStart - gt.slice.sourceEnd) > 0.04)
                ) {
                  Ae(Ce, Nt.sourceStart, Nt.effectiveSpeed, me);
                  return;
                } else
                  Math.abs(Ce.playbackRate - Nt.effectiveSpeed) > 0.01 &&
                    (Ce.playbackRate = Nt.effectiveSpeed);
              }
            }
            let St,
              rn = !1,
              dl = !1;
            if (
              pe &&
              (Vt == null ? void 0 : Vt.current) !== null &&
              (Vt == null ? void 0 : Vt.current) !== void 0
            )
              ((St = Math.max(0, (me - Vt.current - je) / 1e3)),
                St >= q.totalOutputDuration &&
                  ((St = q.totalOutputDuration), (dl = !0)));
            else {
              const Yt =
                  Ce && Number.isFinite(Ce.currentTime) && Z.length <= 1
                    ? Ce.currentTime
                    : Qe,
                Nt = Kf(q, Yt, Xe, !pe);
              ((St = Nt.outputTime), (rn = Nt.discontinuity), (dl = Nt.ended));
            }
            const Er = Zo(q, dt ? dt.current : 0),
              Xt = Zo(q, St);
            (dt && (dt.current = St), (Qe = Xt.sourceTime));
            const ti = rn || Er.sliceIndex !== Xt.sliceIndex,
              Kl =
                rn ||
                (ti &&
                  Er.slice &&
                  Xt.slice &&
                  Math.abs(Xt.slice.sourceStart - Er.slice.sourceEnd) > 0.04);
            if (Ce && !Ke()) {
              const Yt = a.preservePitch ?? !0;
              ("preservesPitch" in Ce && (Ce.preservesPitch = Yt),
                Math.abs(Ce.playbackRate - Xt.effectiveSpeed) > 0.01 &&
                  (Ce.playbackRate = Xt.effectiveSpeed));
              const Nt = pe ? 0.3 : 0.15;
              if (!Ce.seeking && (Kl || Math.abs(Ce.currentTime - Qe) > Nt)) {
                ((_t.current = Qe), W(Qe), Ae(Ce, Qe, Xt.effectiveSpeed, me));
                return;
              } else
                Ce.paused && !dl && !Ce.seeking && Ce.play().catch(() => {});
            }
            ((_t.current = Qe), W(Qe));
          }
          const Je =
              de.find((Ce) => Qe >= Ce.startTime && Qe <= Ce.endTime) || null,
            xe = Os(le, Qe),
            Le = Je ? Je.scale : 1,
            nn = Je ? (Je.mode === "follow-cursor" ? xe.x : Je.targetX) : 0.5,
            Ft = Je ? (Je.mode === "follow-cursor" ? xe.y : Je.targetY) : 0.5,
            { stiffness: oe, damping: at } = As[a.springPreset],
            It = en.current,
            Cr = Gr(It.scale, It.scaleVel, Le, oe, at, Xe),
            al = Gr(It.focusX, It.focusXVel, nn, oe, at, Xe),
            ul = Gr(It.focusY, It.focusYVel, Ft, oe, at, Xe),
            cl = Gr(It.cursorX, It.cursorXVel, xe.x, 380, 34, Xe),
            Mr = Gr(It.cursorY, It.cursorYVel, xe.y, 380, 34, Xe),
            jr = Je && a.webcamShrinkOnZoom ? 0.76 : 1,
            mn = Gr(It.webcamScale, It.webcamScaleVel, jr, oe, at, Xe);
          en.current = {
            scale: Cr.value,
            scaleVel: Cr.velocity,
            focusX: al.value,
            focusXVel: al.velocity,
            focusY: ul.value,
            focusYVel: ul.velocity,
            cursorX: cl.value,
            cursorXVel: cl.velocity,
            cursorY: Mr.value,
            cursorYVel: Mr.velocity,
            webcamScale: mn.value,
            webcamScaleVel: mn.velocity,
          };
          const kt = qt.current;
          if (kt && !Ke()) {
            const Ce = kt.getContext("2d");
            if (Ce) {
              const gt = B.current,
                St = xc(
                  a.aspectRatio,
                  (gt == null ? void 0 : gt.videoWidth) || 1920,
                  (gt == null ? void 0 : gt.videoHeight) || 1080,
                );
              ((kt.width !== St.width || kt.height !== St.height) &&
                ((kt.width = St.width), (kt.height = St.height)),
                (qr.current = wc({
                  ctx: Ce,
                  canvasW: kt.width,
                  canvasH: kt.height,
                  videoEl: gt,
                  webcamEl: ht.current,
                  isDemoMode: N,
                  timeSec: Qe,
                  config: a,
                  springState: en.current,
                  mouseEvents: le,
                  areaCrop: $,
                })));
            }
          }
        },
        Ge = (me) => {
          ((w = 0),
            !Ke() &&
              ((H = me), Ne(me), Ke() || (w = requestAnimationFrame(Ge))));
        };
      return (
        (w = requestAnimationFrame(Ge)),
        (E = window.setInterval(() => {
          if (Ke()) return;
          const me = performance.now();
          ((typeof document < "u" && document.hidden) || me - H >= 48) &&
            ((H = me), Ne(me));
        }, 20)),
        () => {
          ((A = !0),
            Se && (Se(), (Se = null)),
            w && (cancelAnimationFrame(w), (w = 0)),
            E && (clearInterval(E), (E = 0)));
        }
      );
    }, [te, re, pe, N, ce, V, a, Z, de, le, $]));
  const Jr = C.useCallback(
      (w) => {
        const E = Number(Math.max(0, Math.min(T, w)).toFixed(2));
        pe || ((bt.current = !1), we(!1), B.current && B.current.pause());
        const A = Ds(Z, ce, V, a.playbackSpeed),
          se = Rc(A, E);
        ((dt.current = se.outputTime),
          (_t.current = E),
          W(E),
          !N && B.current && (B.current.currentTime = E));
      },
      [Z, a.playbackSpeed, T, N, pe, V, ce],
    ),
    Vl = C.useCallback(() => {
      we((w) => {
        const E = !w;
        return (
          (bt.current = E),
          !N &&
            B.current &&
            (E ? B.current.play().catch(() => {}) : B.current.pause()),
          E
        );
      });
    }, [N]),
    wr = C.useCallback(async () => {
      var w, E;
      if ((w = window.studioAPI) != null && w.openHud) {
        await window.studioAPI.openHud(!0);
        return;
      }
      if (
        (rt(!0), X(!0), c(null), (E = window.studioAPI) != null && E.getSources)
      ) {
        const A = await window.studioAPI.getSources();
        (X(!1), Array.isArray(A) ? ne(A) : (ne([]), c(A.error)));
      } else (X(!1), ne([]));
    }, []),
    Bl = C.useCallback(async () => {
      try {
        const w = await fetch("../api/launch-desktop", { method: "POST" }),
          E = await w.json().catch(() => ({}));
        w.ok && E.ok
          ? Re("已在 macOS 桌面唤起独立版 Screen Studio 应用与悬浮录制条！")
          : Re(
              E.error ||
                "当前环境未安装独立桌面版，请直接使用左侧「在工作台内直接录制」按钮",
            );
      } catch {
        Re("无法连接工作台后端，请直接使用工作台内建录屏功能");
      }
    }, []),
    Bt = C.useCallback(
      async (w, E, A) => {
        var Be, Ke;
        (rt(!1),
          we(!1),
          Ve(0),
          g(E || null),
          (F.current = E || null),
          (kn.current = []),
          (Sn.current = []));
        let se = !1,
          H = "";
        ((On.current = void 0),
          (ir.current =
            A != null && A.bounds
              ? {
                  mode: A.mode || "display",
                  x: A.bounds.x,
                  y: A.bounds.y,
                  width: A.bounds.width,
                  height: A.bounds.height,
                  scaleFactor: A.bounds.scaleFactor,
                }
              : null));
        try {
          if ((Be = window.studioAPI) != null && Be.startMouseTracker) {
            const q = await window.studioAPI.startMouseTracker(A);
            q && q.ok
              ? ((se = !0),
                (On.current = q.trackerStartEpochMs),
                q.target &&
                  q.target.width > 10 &&
                  q.target.height > 10 &&
                  (ir.current = {
                    mode:
                      q.target.mode ||
                      (A == null ? void 0 : A.mode) ||
                      "display",
                    x: q.target.x,
                    y: q.target.y,
                    width: q.target.width,
                    height: q.target.height,
                    scaleFactor: q.target.scaleFactor,
                  }))
              : (H =
                  (q == null ? void 0 : q.error) || "原生鼠标追踪器未能启动");
          } else {
            const q = await fetch("../api/tracker/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(A || {}),
              }),
              Ae = await q.json().catch(() => ({}));
            q.ok && Ae.ok
              ? ((se = !0),
                (On.current = Ae.trackerStartEpochMs),
                Ae.target &&
                  Ae.target.width > 10 &&
                  Ae.target.height > 10 &&
                  (ir.current = {
                    mode:
                      Ae.target.mode ||
                      (A == null ? void 0 : A.mode) ||
                      "display",
                    x: Ae.target.x,
                    y: Ae.target.y,
                    width: Ae.target.width,
                    height: Ae.target.height,
                    scaleFactor: Ae.target.scaleFactor,
                  }))
              : (H = (Ae == null ? void 0 : Ae.error) || `HTTP ${q.status}`);
          }
        } catch (q) {
          H = (q == null ? void 0 : q.message) || "追踪器请求异常";
        }
        Jt.current = se;
        const je = (q) => {
          const Ae = Date.now();
          Sn.current.push({
            t: Math.max(0, performance.now() - Nn.current),
            epochMs: Ae,
            x: Math.max(
              0,
              Math.min(1, q.clientX / Math.max(1, window.innerWidth)),
            ),
            y: Math.max(
              0,
              Math.min(1, q.clientY / Math.max(1, window.innerHeight)),
            ),
            inBounds: !0,
            type:
              q.type === "mousedown"
                ? "down"
                : q.type === "mouseup"
                  ? "up"
                  : "move",
            button: q.button,
          });
        };
        (window.addEventListener("mousemove", je),
          window.addEventListener("mousedown", je));
        const Ee = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
          ? "video/webm;codecs=vp9,opus"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
            ? "video/webm;codecs=vp9"
            : "video/webm";
        let ke;
        try {
          ke = new MediaRecorder(w, { mimeType: Ee, videoBitsPerSecond: 12e6 });
        } catch (q) {
          (window.removeEventListener("mousemove", je),
            window.removeEventListener("mousedown", je),
            w.getTracks().forEach((Ae) => Ae.stop()),
            se &&
              ((Jt.current = !1),
              (Ke = window.studioAPI) != null && Ke.stopMouseTracker
                ? await window.studioAPI.stopMouseTracker().catch(() => {})
                : await fetch("../api/tracker/stop", { method: "POST" }).catch(
                    () => {},
                  )),
            Re(
              `启动录制器失败: ${(q == null ? void 0 : q.message) || "不支持的媒体流格式"}`,
            ));
          return;
        }
        const _e = w.getVideoTracks()[0],
          Se = () => {
            if (ke.state !== "inactive")
              try {
                ke.stop();
              } catch {}
          };
        (_e == null || _e.addEventListener("ended", Se),
          (ke.ondataavailable = (q) => {
            q.data && q.data.size > 0 && kn.current.push(q.data);
          }),
          (ke.onstop = async () => {
            var Le, nn, Ft;
            (_e == null || _e.removeEventListener("ended", Se),
              window.removeEventListener("mousemove", je),
              window.removeEventListener("mousedown", je),
              w.getTracks().forEach((oe) => oe.stop()),
              (Le = window.studioAPI) != null &&
                Le.clearMask &&
                (await window.studioAPI.clearMask()));
            const q = Math.max(1, (performance.now() - Nn.current) / 1e3);
            let Ae = [],
              Ne = On.current;
            if (Jt.current)
              if (
                ((Jt.current = !1),
                (nn = window.studioAPI) != null && nn.stopMouseTracker)
              ) {
                const oe = await window.studioAPI
                  .stopMouseTracker()
                  .catch(() => null);
                oe != null &&
                  oe.ok &&
                  Array.isArray(oe.events) &&
                  ((Ae = oe.events),
                  oe.trackerStartEpochMs && (Ne = oe.trackerStartEpochMs));
              } else
                try {
                  const oe = await fetch("../api/tracker/stop", {
                    method: "POST",
                  });
                  if (oe.ok) {
                    const at = await oe.json();
                    at != null &&
                      at.ok &&
                      Array.isArray(at.events) &&
                      ((Ae = at.events),
                      at.trackerStartEpochMs && (Ne = at.trackerStartEpochMs));
                  }
                } catch {}
            const Ge = se && Ae.length > 0,
              me = vc(
                Ge
                  ? {
                      events: Ae,
                      recordStartEpochMs: or.current,
                      trackerStartEpochMs: Ne,
                      captureBounds: ir.current,
                      areaCrop: F.current,
                    }
                  : {
                      events: Sn.current,
                      recordStartEpochMs: or.current,
                      trackerStartEpochMs: or.current,
                      captureBounds: null,
                      areaCrop: F.current,
                    },
              ),
              Ie = new Blob(kn.current, { type: Ee }),
              Xe = URL.createObjectURL(Ie);
            (h && URL.revokeObjectURL(h), I(Xe), v(!1), fe(!1));
            const Qe = Number(q.toFixed(2));
            (M(Qe),
              O(0),
              ee(Qe),
              W(0),
              ie([
                {
                  id: `clip-${Date.now()}`,
                  startTime: 0,
                  endTime: Qe,
                  speed: 1,
                },
              ]),
              Pe(null),
              De(me));
            const ft = gc(me, q);
            (ge(ft), ve(((Ft = ft[0]) == null ? void 0 : Ft.id) || null));
            const Je = me.filter((oe) => oe.type === "down").length,
              xe = F.current
                ? ` · 区域裁剪 ${F.current.pxW}×${F.current.pxH}`
                : "";
            (Re(
              Ge
                ? `录制完成 (${q.toFixed(1)}s${xe}) — 原生追踪到录区内 ${Je} 次鼠标点击，已生成 ${ft.length} 个自动缩放镜头`
                : se
                  ? `录制完成 (${q.toFixed(1)}s${xe}) — 录制期间录区内无点击事件，可点击预览画面手动添加缩放焦点`
                  : `录制完成 (${q.toFixed(1)}s${xe}) — 原生全局追踪未启用 (${H || "已降级为窗口内事件"})，可点击画面手动对焦`,
            ),
              B.current &&
                ((B.current.onloadedmetadata = null),
                (B.current.src = Xe),
                (B.current.currentTime = 0),
                B.current.play().catch(() => {}),
                (bt.current = !0),
                we(!0)));
          }),
          (fn.current = ke),
          (Nn.current = performance.now()),
          (or.current = Date.now()),
          ke.start(200),
          fe(!0),
          Re(
            se
              ? "正在录制屏幕与原生全局鼠标轨迹... 在目标录区点击鼠标将自动生成缩放关键帧"
              : `正在录制屏幕 (原生追踪未就绪: ${H || "已降级为窗口内光标跟踪"})`,
          ));
      },
      [h],
    ),
    el = C.useCallback(
      async (w) => {
        try {
          const E = await navigator.mediaDevices.getUserMedia({
            audio: !1,
            video: {
              mandatory: {
                chromeMediaSource: "desktop",
                chromeMediaSourceId: w.id,
                maxWidth: 3840,
                maxHeight: 2160,
                maxFrameRate: 60,
              },
            },
          });
          if (y)
            try {
              (
                await navigator.mediaDevices.getUserMedia({
                  audio: !0,
                  video: !1,
                })
              )
                .getAudioTracks()
                .forEach((H) => E.addTrack(H));
            } catch {}
          const A = {
            mode: w.isScreen ? "display" : "window",
            displayId: w.displayId,
            windowId: w.windowId,
            windowName: w.isScreen ? void 0 : w.name,
            bounds:
              w.screenWidth > 0 && w.screenHeight > 0
                ? {
                    x: w.boundsX ?? 0,
                    y: w.boundsY ?? 0,
                    width: w.screenWidth,
                    height: w.screenHeight,
                    scaleFactor: w.scaleFactor ?? 2,
                  }
                : null,
          };
          await Bt(E, null, A);
        } catch (E) {
          c(
            (E == null ? void 0 : E.message) ||
              "无法启动指定源录制，请尝试调用系统屏幕选择器",
          );
        }
      },
      [y, Bt],
    ),
    Un = C.useCallback(async () => {
      try {
        const w = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 60 },
          audio: y,
        });
        await Bt(w, null, { mode: "display" });
      } catch (w) {
        c((w == null ? void 0 : w.message) || "已取消屏幕录制选择");
      }
    }, [y, Bt]),
    tl = C.useCallback(() => {
      var w, E, A;
      ((E = (w = window.studioAPI) == null ? void 0 : w.clearMask) == null ||
        E.call(w),
        fn.current && fn.current.state !== "inactive"
          ? fn.current.stop()
          : Jt.current &&
            ((Jt.current = !1),
            (A = window.studioAPI) != null && A.stopMouseTracker
              ? window.studioAPI.stopMouseTracker().catch(() => {})
              : fetch("../api/tracker/stop", { method: "POST" }).catch(
                  () => {},
                )));
    }, []);
  C.useEffect(() => {
    var A, se;
    if (!((A = window.studioAPI) != null && A.onCommandStartRecord)) return;
    const w = window.studioAPI.onCommandStartRecord(async (H) => {
        var je;
        try {
          (K(H.micEnabled),
            H.cameraEnabled && !Et.current
              ? await tn()
              : !H.cameraEnabled && Et.current && (await tn()));
          let Ee = H.sourceId,
            ke;
          if ((je = window.studioAPI) != null && je.getSources) {
            const Se = await window.studioAPI.getSources();
            Array.isArray(Se) &&
              Se.length > 0 &&
              ((ke =
                Se.find((Be) => Be.id === Ee) ||
                Se.find((Be) => Be.isScreen) ||
                Se[0]),
              !Ee && ke && (Ee = ke.id));
          }
          const _e = {
            mode: H.mode,
            displayId: H.displayId ?? (ke == null ? void 0 : ke.displayId),
            windowId: H.windowId ?? (ke == null ? void 0 : ke.windowId),
            windowName: H.windowName ?? (ke && !ke.isScreen ? ke.name : void 0),
            bounds:
              H.bounds ||
              (ke && ke.screenWidth > 0 && ke.screenHeight > 0
                ? {
                    x: ke.boundsX ?? 0,
                    y: ke.boundsY ?? 0,
                    width: ke.screenWidth,
                    height: ke.screenHeight,
                    scaleFactor: ke.scaleFactor ?? 2,
                  }
                : null),
          };
          if (Ee) {
            const Se = await navigator.mediaDevices.getUserMedia({
              audio: !1,
              video: {
                mandatory: {
                  chromeMediaSource: "desktop",
                  chromeMediaSourceId: Ee,
                  maxWidth: 3840,
                  maxHeight: 2160,
                  maxFrameRate: 60,
                },
              },
            });
            if (H.micEnabled)
              try {
                (
                  await navigator.mediaDevices.getUserMedia({
                    audio: !0,
                    video: !1,
                  })
                )
                  .getAudioTracks()
                  .forEach((Ke) => Se.addTrack(Ke));
              } catch {}
            await Bt(Se, H.areaCrop || null, _e);
          } else {
            const Se = await navigator.mediaDevices.getDisplayMedia({
              video: { frameRate: 60 },
              audio: H.micEnabled,
            });
            await Bt(Se, H.areaCrop || null, _e);
          }
        } catch (Ee) {
          Re(
            `从悬浮工具栏启动录制失败: ${(Ee == null ? void 0 : Ee.message) || "请检查录制权限"}`,
          );
        }
      }),
      E =
        (se = window.studioAPI) != null && se.onCommandStopRecord
          ? window.studioAPI.onCommandStopRecord(() => {
              tl();
            })
          : () => {};
    return () => {
      (w(), E());
    };
  }, [tl, tn, Bt]);
  const sr = C.useCallback(
      (w) => {
        var se;
        const E = (se = w.target.files) == null ? void 0 : se[0];
        if (!E) return;
        const A = URL.createObjectURL(E);
        (h && URL.revokeObjectURL(h),
          (bt.current = !1),
          we(!1),
          I(A),
          v(!1),
          De([]),
          ge([]),
          ve(null),
          (_t.current = 0),
          (dt.current = 0),
          W(0),
          B.current &&
            (B.current.pause(),
            (B.current.onloadedmetadata = null),
            (B.current.src = A),
            (B.current.onloadedmetadata = () => {
              var Ee;
              B.current &&
                ((B.current.onloadedmetadata = null),
                B.current.pause(),
                (B.current.currentTime = 0));
              const H = Number(
                Math.max(
                  1,
                  ((Ee = B.current) == null ? void 0 : Ee.duration) || 10,
                ).toFixed(2),
              );
              (M(H),
                O(0),
                ee(H),
                (_t.current = 0),
                (dt.current = 0),
                W(0),
                ie([
                  {
                    id: `clip-${Date.now()}`,
                    startTime: 0,
                    endTime: H,
                    speed: 1,
                  },
                ]),
                Pe(null));
              const je = {
                id: `zoom-${Date.now()}`,
                startTime: Number((H * 0.2).toFixed(2)),
                endTime: Number(Math.min(H, H * 0.55).toFixed(2)),
                scale: 1.9,
                targetX: 0.5,
                targetY: 0.5,
                mode: "manual",
              };
              (ge([je]),
                ve(je.id),
                (bt.current = !1),
                we(!1),
                Re(
                  `已导入视频「${E.name}」— 点击画面任意位置可设置缩放焦点，或在下方时间轴添加缩放块`,
                ));
            })));
      },
      [h],
    ),
    kr = C.useCallback(
      (w) => {
        const E = qt.current,
          A = qr.current;
        if (!E || !A) return;
        const se = E.getBoundingClientRect(),
          H = ((w.clientX - se.left) / Math.max(1, se.width)) * E.width,
          je = ((w.clientY - se.top) / Math.max(1, se.height)) * E.height,
          Ee = Math.max(
            0.05,
            Math.min(0.95, (H - A.frameX) / Math.max(1, A.frameW)),
          ),
          ke = Math.max(
            0.05,
            Math.min(0.95, (je - A.frameY) / Math.max(1, A.frameH)),
          ),
          _e =
            de.find((Se) => R >= Se.startTime && R <= Se.endTime) ||
            de.find((Se) => Se.id === ze);
        if (_e)
          (ge((Se) =>
            Se.map((Be) =>
              Be.id === _e.id
                ? {
                    ...Be,
                    mode: "manual",
                    targetX: Number(Ee.toFixed(3)),
                    targetY: Number(ke.toFixed(3)),
                  }
                : Be,
            ),
          ),
            ve(_e.id),
            Re(
              `已将缩放焦点更新至 (${Math.round(Ee * 100)}%, ${Math.round(ke * 100)}%)`,
            ));
        else {
          const Se = Math.max(0, Number((R - 0.2).toFixed(2))),
            Be = Math.min(T, Number((Se + 2.2).toFixed(2))),
            Ke = {
              id: `zoom-${Date.now()}`,
              startTime: Se,
              endTime: Math.max(Se + 0.6, Be),
              scale: 2,
              targetX: Number(Ee.toFixed(3)),
              targetY: Number(ke.toFixed(3)),
              mode: "manual",
            };
          (ge((q) => [...q, Ke].sort((Ae, Ne) => Ae.startTime - Ne.startTime)),
            ve(Ke.id),
            Re(
              `已在 ${Se.toFixed(1)}s 处新建缩放块，焦点位于 (${Math.round(Ee * 100)}%, ${Math.round(ke * 100)}%)`,
            ));
        }
      },
      [R, T, ze, de],
    ),
    Sr = C.useCallback(() => {
      const w = Math.max(0, Number(R.toFixed(2))),
        E = Math.min(T, Number((w + 2).toFixed(2))),
        A = Os(le, R),
        se = {
          id: `zoom-${Date.now()}`,
          startTime: w,
          endTime: Math.max(w + 0.6, E),
          scale: 2,
          targetX: Number(A.x.toFixed(3)),
          targetY: Number(A.y.toFixed(3)),
          mode: le.length > 0 ? "follow-cursor" : "manual",
        };
      (ge((H) => [...H, se].sort((je, Ee) => je.startTime - Ee.startTime)),
        ve(se.id));
    }, [R, T, le]),
    nl = C.useCallback((w, E) => {
      ge((A) => A.map((se) => (se.id === w ? { ...se, ...E } : se)));
    }, []),
    qo = C.useCallback(
      (w) => {
        (ge((E) => E.filter((A) => A.id !== w)), ze === w && ve(null));
      },
      [ze],
    ),
    Jo = C.useCallback(() => {
      var E;
      if (le.length === 0) {
        Re("当前视频无系统鼠标轨迹数据，可点击预览画面直接手动添加缩放焦点");
        return;
      }
      const w = gc(le, T);
      (ge(w),
        ve(((E = w[0]) == null ? void 0 : E.id) || null),
        Re(`已根据鼠标点击事件重新生成 ${w.length} 个自动缩放区间`));
    }, [le, T]),
    ei = C.useCallback(() => {
      var E;
      const w = hc();
      (B.current && ((B.current.onloadedmetadata = null), B.current.pause()),
        v(!0),
        M(w.duration),
        O(0),
        ee(w.duration),
        (_t.current = 0),
        (dt.current = 0),
        W(0),
        ie([{ id: "clip-demo", startTime: 0, endTime: w.duration, speed: 1 }]),
        Pe(null),
        De(w.mouseEvents),
        ge(w.zoomSegments),
        ve(((E = w.zoomSegments[0]) == null ? void 0 : E.id) || null),
        (bt.current = !0),
        we(!0),
        Re("已恢复内置交互演示工程"));
    }, []),
    pn = C.useCallback(() => {
      var w;
      (w = Pn.current) == null || w.abort();
    }, []),
    Nr = C.useCallback(async () => {
      var Ae;
      const w = qt.current;
      if (!w || pe) return;
      const E = Ds(Z, ce, V, a.playbackSpeed);
      if (E.slices.length === 0 || E.totalOutputDuration <= 0.05) {
        Re(
          "导出失败：所有片段均已被标记跳过或有效时长为 0，请至少保留一段有效画面",
        );
        return;
      }
      const A = new AbortController();
      ((Pn.current = A), lt(!0), We(0), we(!1));
      const se = w.captureStream(60),
        H = [...se.getVideoTracks()];
      let je = null;
      if (!a.audioMuted)
        try {
          const Ne = window.AudioContext || window.webkitAudioContext;
          if (Ne) {
            (!Cn.current || Cn.current.state === "closed") &&
              (Cn.current = new Ne());
            const Ge = Cn.current;
            if (
              (Ge.state === "suspended" && (await Ge.resume().catch(() => {})),
              (je = Ge.createMediaStreamDestination()),
              !N && B.current)
            )
              ($n.current ||
                (($n.current = Ge.createMediaElementSource(B.current)),
                $n.current.connect(Ge.destination)),
                $n.current.connect(je));
            else if (N) {
              const Ie = Ge.createOscillator(),
                Xe = Ge.createGain();
              ((Ie.type = "sine"),
                (Ie.frequency.value = 440),
                (Xe.gain.value = 1e-4),
                Ie.connect(Xe),
                Xe.connect(je),
                Ie.start(),
                A.signal.addEventListener("abort", () => {
                  try {
                    (Ie.stop(), Ie.disconnect());
                  } catch {}
                }));
            }
            const me = je.stream.getAudioTracks()[0];
            me && H.push(me);
          }
        } catch {
          if (!N && B.current && B.current.captureStream)
            try {
              B.current
                .captureStream()
                .getAudioTracks()
                .forEach((Ge) => H.push(Ge));
            } catch {}
        }
      const Ee = new MediaStream(H),
        ke =
          MediaRecorder.isTypeSupported("video/mp4;codecs=avc1,mp4a.40.2") ||
          MediaRecorder.isTypeSupported("video/mp4;codecs=avc1"),
        _e = ke
          ? MediaRecorder.isTypeSupported("video/mp4;codecs=avc1,mp4a.40.2")
            ? "video/mp4;codecs=avc1,mp4a.40.2"
            : "video/mp4;codecs=avc1"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
            ? "video/webm;codecs=vp9,opus"
            : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
              ? "video/webm;codecs=vp9"
              : "video/webm",
        Se = ke ? "mp4" : "webm",
        Be = async (Ne, Ge) => {
          (Math.abs(Ne.currentTime - Ge) < 0.015 && Ne.readyState >= 2) ||
            (await new Promise((me, Ie) => {
              let Xe = !1;
              const Qe = window.setTimeout(() => {
                  Xe || ((Xe = !0), xe(), me());
                }, 1200),
                ft = () => {
                  Xe || ((Xe = !0), xe(), me());
                },
                Je = () => {
                  Xe || ((Xe = !0), xe(), Ie(new Error("视频解码或定位失败")));
                },
                xe = () => {
                  (clearTimeout(Qe),
                    Ne.removeEventListener("seeked", ft),
                    Ne.removeEventListener("error", Je));
                };
              (Ne.addEventListener("seeked", ft, { once: !0 }),
                Ne.addEventListener("error", Je, { once: !0 }));
              try {
                Ne.currentTime = Ge;
              } catch (Le) {
                (xe(), Ie(Le));
              }
            }));
        };
      let Ke = null;
      const q = () => {
        if (
          ((Vt.current = null),
          Ke !== null && (clearInterval(Ke), (Ke = null)),
          je && $n.current)
        )
          try {
            $n.current.disconnect(je);
          } catch {}
        (se.getTracks().forEach((Ne) => Ne.stop()),
          je == null || je.stream.getTracks().forEach((Ne) => Ne.stop()),
          !N && B.current && B.current.pause(),
          we(!1),
          lt(!1));
      };
      try {
        const Ne = E.slices[0];
        if (
          ((dt.current = 0),
          (_t.current = Ne.sourceStart),
          W(Ne.sourceStart),
          (en.current = yc()),
          !N && B.current)
        ) {
          B.current.pause();
          const xe = a.preservePitch ?? !0;
          ("preservesPitch" in B.current && (B.current.preservesPitch = xe),
            (B.current.playbackRate = Ne.effectiveSpeed),
            await Be(B.current, Ne.sourceStart));
        }
        const Ge = w.getContext("2d");
        if (Ge) {
          const xe = B.current,
            Le = xc(
              a.aspectRatio,
              (xe == null ? void 0 : xe.videoWidth) || 1920,
              (xe == null ? void 0 : xe.videoHeight) || 1080,
            );
          (w.width !== Le.width || w.height !== Le.height) &&
            ((w.width = Le.width), (w.height = Le.height));
          const nn =
            de.find(
              (Ft) =>
                Ne.sourceStart >= Ft.startTime && Ne.sourceStart <= Ft.endTime,
            ) || null;
          wc({
            ctx: Ge,
            canvasW: w.width,
            canvasH: w.height,
            videoEl: xe,
            webcamEl: ht.current,
            isDemoMode: N,
            timeSec: Ne.sourceStart,
            config: a,
            springState: en.current,
            mouseEvents: le,
            activeSegment: nn,
            areaCrop: $,
          });
        }
        if (A.signal.aborted) {
          (q(), Re("已取消视频导出"));
          return;
        }
        const me = [],
          Ie = new MediaRecorder(Ee, {
            mimeType: _e,
            videoBitsPerSecond: 16e6,
            audioBitsPerSecond: 192e3,
          });
        Ie.ondataavailable = (xe) => {
          xe.data && xe.data.size > 0 && me.push(xe.data);
        };
        const Xe = new Promise((xe, Le) => {
          ((Ie.onerror = () => Le(new Error("MediaRecorder 编码导出异常"))),
            (Ie.onstop = () => {
              A.signal.aborted ? xe(null) : xe(new Blob(me, { type: _e }));
            }));
        });
        A.signal.addEventListener("abort", () => {
          if (Ie.state !== "inactive")
            try {
              Ie.stop();
            } catch {}
        });
        const Qe = performance.now();
        ((Vt.current = Qe),
          Ie.start(100),
          we(!0),
          !N && B.current && (await B.current.play().catch(() => {})));
        const ft = E.totalOutputDuration * 1e3;
        Ke = window.setInterval(() => {
          if (A.signal.aborted) {
            Ke !== null && clearInterval(Ke);
            return;
          }
          const xe = dt.current * 1e3,
            Le = performance.now() - Qe,
            nn = Math.min(99, Math.round((xe / Math.max(100, ft)) * 100));
          (We(nn),
            (xe >= ft - 15 || Le >= ft + 1500) &&
              (Ke !== null && (clearInterval(Ke), (Ke = null)),
              Ie.state !== "inactive" && Ie.stop()));
        }, 40);
        const Je = await Xe;
        if ((q(), !Je || A.signal.aborted)) {
          Re("已取消视频导出");
          return;
        }
        if ((We(100), (Ae = window.studioAPI) != null && Ae.saveVideo)) {
          const xe = await Je.arrayBuffer(),
            Le = await window.studioAPI.saveVideo(xe, Se);
          !Le.canceled && Le.filePath
            ? Re(
                `视频已成功导出 (${E.totalOutputDuration.toFixed(1)}s) 至: ${Le.filePath}`,
              )
            : Re("已取消导出保存");
        } else {
          try {
            const nn = await Je.arrayBuffer(),
              Ft = await fetch(`../api/export?ext=${Se}`, {
                method: "POST",
                headers: { "Content-Type": "application/octet-stream" },
                body: nn,
              });
            if (Ft.ok) {
              const oe = await Ft.json();
              if (oe.downloadUrl) {
                const at = document.createElement("a");
                ((at.href = oe.downloadUrl),
                  (at.download = oe.fileName || `ScreenStudio-Export.${Se}`),
                  document.body.appendChild(at),
                  at.click(),
                  at.remove(),
                  Re(
                    `视频已导出保存 (${oe.fileName} · 时长 ${E.totalOutputDuration.toFixed(1)}s)`,
                  ));
                return;
              }
            }
          } catch {}
          const xe = URL.createObjectURL(Je),
            Le = document.createElement("a");
          ((Le.href = xe),
            (Le.download = `ScreenStudio-Export.${Se}`),
            Le.click(),
            setTimeout(() => URL.revokeObjectURL(xe), 1e4),
            Re(
              `视频已合成并开始下载 (时长 ${E.totalOutputDuration.toFixed(1)}s)`,
            ));
        }
      } catch (Ne) {
        (q(),
          Re(
            `导出中断: ${(Ne == null ? void 0 : Ne.message) || "发生未知错误"}`,
          ));
      }
    }, [$, Z, a, N, pe, le, V, ce, de]);
  return (
    C.useEffect(() => {
      window.__screenStudioTest = {
        loadSyntheticProject: async (w) => {
          ((bt.current = !1),
            we(!1),
            w.config && d((E) => ({ ...E, ...w.config })),
            M(w.duration),
            O(0),
            ee(w.duration),
            W(0),
            (_t.current = 0),
            (dt.current = 0),
            ie(w.clipSegments),
            ge(w.zoomSegments),
            De(w.mouseEvents),
            w.videoUrl && B.current
              ? ((B.current.onloadedmetadata = null),
                B.current.pause(),
                I(w.videoUrl),
                v(!1),
                (B.current.src = w.videoUrl),
                await new Promise((E, A) => {
                  if (!B.current) return E();
                  ((B.current.onloadeddata = () => {
                    (B.current &&
                      ((B.current.onloadeddata = null),
                      (B.current.onerror = null)),
                      E());
                  }),
                    (B.current.onerror = () => {
                      (B.current &&
                        ((B.current.onloadeddata = null),
                        (B.current.onerror = null)),
                        A(new Error("Failed to load synthetic video")));
                    }));
                }))
              : v(!!(w.isDemoMode ?? !0)));
        },
        triggerExport: () => Nr(),
        cancelExport: () => pn(),
        getState: () => ({
          isExporting: pe,
          exportProgress: qe,
          isPlaying: bt.current,
          currentTime: _t.current,
          clipSegments: Z,
          scale: en.current.scale,
          focusX: en.current.focusX,
          focusY: en.current.focusY,
          statusBanner: jt,
        }),
      };
    }, [Z, qe, pn, Nr, pe, te, jt]),
    s.jsxs("div", {
      className:
        "h-screen w-screen flex flex-col bg-[#0c0d10] text-zinc-100 overflow-hidden select-none",
      children: [
        s.jsx("video", {
          ref: B,
          className: "hidden",
          playsInline: !0,
          muted: !1,
        }),
        s.jsx("video", {
          ref: ht,
          className: "hidden",
          playsInline: !0,
          muted: !0,
        }),
        s.jsxs("header", {
          className: `h-13 bg-[#12141a] border-b border-[#222632] flex items-center justify-between ${(ol = window.studioAPI) != null && ol.isDesktopApp ? "pl-20" : "pl-4"} pr-4 py-2.5 app-drag-region shrink-0`,
          children: [
            s.jsxs("div", {
              className: "flex items-center gap-3 app-no-drag",
              children: [
                s.jsxs("div", {
                  className: "flex items-center gap-2",
                  children: [
                    s.jsx("div", {
                      className:
                        "w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow",
                      children: s.jsx(Hs, { className: "w-4 h-4 text-white" }),
                    }),
                    s.jsx("div", {
                      children: s.jsxs("div", {
                        className:
                          "text-xs font-bold tracking-tight text-white flex items-center gap-1.5",
                        children: [
                          "Screen Studio",
                          s.jsx("span", {
                            className:
                              "text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium",
                            children:
                              (il = window.studioAPI) != null && il.isDesktopApp
                                ? "macOS Desktop + Floating HUD"
                                : Ye.hasNativeTracker
                                  ? "Workbench + Native Tracker"
                                  : "Web Workbench Mode",
                          }),
                        ],
                      }),
                    }),
                  ],
                }),
                s.jsx("div", { className: "h-4 w-px bg-[#262b38] mx-1" }),
                re
                  ? s.jsxs("button", {
                      onClick: tl,
                      className:
                        "flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold animate-pulse shadow-lg transition",
                      children: [
                        s.jsx(Pc, { className: "w-3.5 h-3.5 fill-white" }),
                        "停止录制 (",
                        ye,
                        "s · 已捕获 ",
                        Fe,
                        " 次点击)",
                      ],
                    })
                  : s.jsxs("div", {
                      className: "flex items-center gap-2",
                      children: [
                        s.jsxs("button", {
                          onClick:
                            (sl = window.studioAPI) != null && sl.isDesktopApp
                              ? wr
                              : Un,
                          className:
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-sm transition",
                          children: [
                            s.jsx(zc, { className: "w-3.5 h-3.5" }),
                            (Yl = window.studioAPI) != null && Yl.isDesktopApp
                              ? "桌面悬浮录制条 (Display / Window / Area / Device)"
                              : Ye.hasNativeTracker
                                ? "在工作台内直接录制 (连动 macOS 原生鼠标追踪)"
                                : "在工作台内录制屏幕 (浏览器标准录制)",
                          ],
                        }),
                        !((Ql = window.studioAPI) != null && Ql.isDesktopApp) &&
                          Ye.desktopAppInstalled &&
                          s.jsx("button", {
                            onClick: Bl,
                            className:
                              "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1d2230] hover:bg-[#262d3f] border border-indigo-500/40 text-indigo-300 text-xs font-medium transition",
                            title:
                              "唤起本机已安装的独立桌面版 Screen Studio 应用（支持桌面悬浮录制条与区域框选）",
                            children: "打开独立桌面版 (含悬浮条)",
                          }),
                      ],
                    }),
                s.jsxs("label", {
                  className:
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b1f2a] hover:bg-[#242937] border border-[#2c3242] text-xs font-medium text-zinc-200 cursor-pointer transition",
                  children: [
                    s.jsx(Vf, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "导入视频",
                    s.jsx("input", {
                      type: "file",
                      accept: "video/*",
                      onChange: sr,
                      className: "hidden",
                    }),
                  ],
                }),
                !N &&
                  s.jsx("button", {
                    onClick: ei,
                    className:
                      "px-2.5 py-1.5 rounded-lg bg-[#181b24] hover:bg-[#212632] text-xs text-zinc-400 hover:text-zinc-200 transition",
                    children: "切回演示工程",
                  }),
              ],
            }),
            jt &&
              s.jsxs("div", {
                className:
                  "hidden xl:flex items-center gap-1.5 bg-[#171a22] border border-[#252a37] px-3 py-1 rounded-full text-[11px] text-zinc-300 max-w-md truncate",
                children: [
                  s.jsx(Cf, {
                    className: "w-3.5 h-3.5 text-emerald-400 shrink-0",
                  }),
                  s.jsx("span", { className: "truncate", children: jt }),
                ],
              }),
            s.jsx("div", {
              className: "flex items-center gap-2.5 app-no-drag",
              children: pe
                ? s.jsxs("div", {
                    className: "flex items-center gap-2",
                    children: [
                      s.jsxs("button", {
                        disabled: !0,
                        className:
                          "flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600/70 text-white text-xs font-semibold shadow",
                        children: [
                          s.jsx(Ef, { className: "w-3.5 h-3.5 animate-spin" }),
                          "正在渲染导出 (",
                          qe,
                          "%)",
                        ],
                      }),
                      s.jsx("button", {
                        onClick: pn,
                        className:
                          "px-2.5 py-1.5 rounded-lg bg-rose-600/25 hover:bg-rose-600/40 border border-rose-500/40 text-rose-200 text-xs font-medium transition",
                        children: "取消导出",
                      }),
                    ],
                  })
                : s.jsxs("button", {
                    onClick: Nr,
                    disabled: re,
                    className:
                      "flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow transition",
                    children: [
                      s.jsx(jf, { className: "w-3.5 h-3.5" }),
                      "导出高清视频",
                    ],
                  }),
            }),
          ],
        }),
        s.jsxs("div", {
          className: "flex-1 flex min-h-0 overflow-hidden",
          children: [
            s.jsxs("main", {
              className:
                "flex-1 flex flex-col items-center justify-center p-6 bg-[#0b0d12] relative overflow-hidden",
              children: [
                s.jsx("div", {
                  className:
                    "relative w-full h-full flex items-center justify-center",
                  children: s.jsx("canvas", {
                    ref: qt,
                    onClick: kr,
                    title: "点击画面任意位置可直接设置或新建固定缩放焦点",
                    className:
                      "max-w-full max-h-full object-contain rounded-xl shadow-[0_25px_70px_rgba(0,0,0,0.75)] border border-white/10 cursor-crosshair",
                  }),
                }),
                s.jsxs("div", {
                  className:
                    "absolute bottom-3 left-4 flex items-center gap-3 bg-[#14171f]/90 backdrop-blur border border-[#262b3a] px-3 py-1.5 rounded-lg text-[11px] text-zinc-400 pointer-events-none",
                  children: [
                    s.jsxs("span", {
                      className:
                        "flex items-center gap-1 text-indigo-300 font-medium",
                      children: [
                        s.jsx(jc, { className: "w-3.5 h-3.5" }),
                        "画布点选对焦：点击预览画面任意位置即可将镜头聚焦到该处",
                      ],
                    }),
                    s.jsx("span", { children: "·" }),
                    s.jsxs("span", {
                      className: "flex items-center gap-1",
                      children: [
                        s.jsx(Sf, {
                          className: "w-3.5 h-3.5 text-emerald-400",
                        }),
                        "弹簧状态：",
                        Math.abs(en.current.scale - 1) > 0.05
                          ? "特写推镜中"
                          : "全局画面",
                      ],
                    }),
                  ],
                }),
              ],
            }),
            s.jsx(qf, {
              config: a,
              hasWebcamStream: a.webcamEnabled,
              onChange: Wn,
              onToggleWebcamDevice: tn,
            }),
          ],
        }),
        s.jsx(Zf, {
          duration: T,
          currentTime: R,
          trimStart: ce,
          trimEnd: V,
          isPlaying: te,
          clipSegments: Z,
          selectedClipId: Ue,
          zoomSegments: de,
          selectedSegmentId: ze,
          mouseEvents: le,
          onSeek: Jr,
          onTogglePlay: Vl,
          onTrimChange: (w, E) => {
            (O(w), ee(E), (R < w || R > E) && Jr(w));
          },
          onSelectClip: Pe,
          onSplitClipAtPlayhead: Mn,
          onUpdateClip: Hl,
          onDeleteOrRestoreClip: Wl,
          onResetClips: Ul,
          onSelectSegment: ve,
          onAddSegment: Sr,
          onUpdateSegment: nl,
          onDeleteSegment: qo,
          onRegenerateAutoZoom: Jo,
        }),
        s.jsx(Jf, {
          isOpen: $e,
          sources: _,
          loading: z,
          error: L,
          micEnabled: y,
          webcamEnabled: a.webcamEnabled,
          onRefresh: wr,
          onToggleMic: () => K((w) => !w),
          onToggleWebcam: tn,
          onSelectSourceAndRecord: el,
          onBrowserFallbackRecord: Un,
          onClose: () => rt(!1),
        }),
      ],
    })
  );
}
yf.createRoot(document.getElementById("root")).render(
  s.jsx(C.StrictMode, { children: s.jsx(lp, {}) }),
);
