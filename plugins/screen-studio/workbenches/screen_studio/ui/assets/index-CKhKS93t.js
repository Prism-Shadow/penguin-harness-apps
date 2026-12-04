(function () {
  const a = document.createElement("link").relList;
  if (a && a.supports && a.supports("modulepreload")) return;
  for (const v of document.querySelectorAll('link[rel="modulepreload"]')) S(v);
  new MutationObserver((v) => {
    for (const h of v)
      if (h.type === "childList")
        for (const I of h.addedNodes)
          I.tagName === "LINK" && I.rel === "modulepreload" && S(I);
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
  function S(v) {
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
  Hl = {},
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
    S = Symbol.for("react.strict_mode"),
    v = Symbol.for("react.profiler"),
    h = Symbol.for("react.provider"),
    I = Symbol.for("react.context"),
    $ = Symbol.for("react.forward_ref"),
    g = Symbol.for("react.suspense"),
    F = Symbol.for("react.memo"),
    T = Symbol.for("react.lazy"),
    C = Symbol.iterator;
  function R(c) {
    return c === null || typeof c != "object"
      ? null
      : ((c = (C && c[C]) || c["@@iterator"]),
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
  function V(c, y, Z) {
    ((this.props = c),
      (this.context = y),
      (this.refs = O),
      (this.updater = Z || W));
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
  function te() {}
  te.prototype = V.prototype;
  function ne(c, y, Z) {
    ((this.props = c),
      (this.context = y),
      (this.refs = O),
      (this.updater = Z || W));
  }
  var we = (ne.prototype = new te());
  ((we.constructor = ne), ce(we, V.prototype), (we.isPureReactComponent = !0));
  var J = Array.isArray,
    se = Object.prototype.hasOwnProperty,
    Ve = { current: null },
    Re = { key: !0, ref: !0, __self: !0, __source: !0 };
  function oe(c, y, Z) {
    var le,
      pe = {},
      xe = null,
      Te = null;
    if (y != null)
      for (le in (y.ref !== void 0 && (Te = y.ref),
      y.key !== void 0 && (xe = "" + y.key),
      y))
        se.call(y, le) && !Re.hasOwnProperty(le) && (pe[le] = y[le]);
    var Fe = arguments.length - 2;
    if (Fe === 1) pe.children = Z;
    else if (1 < Fe) {
      for (var Be = Array(Fe), ie = 0; ie < Fe; ie++)
        Be[ie] = arguments[ie + 2];
      pe.children = Be;
    }
    if (c && c.defaultProps)
      for (le in ((Fe = c.defaultProps), Fe))
        pe[le] === void 0 && (pe[le] = Fe[le]);
    return {
      $$typeof: u,
      type: c,
      key: xe,
      ref: Te,
      props: pe,
      _owner: Ve.current,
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
  function fe(c) {
    return typeof c == "object" && c !== null && c.$$typeof === u;
  }
  function ve(c) {
    var y = { "=": "=0", ":": "=2" };
    return (
      "$" +
      c.replace(/[=:]/g, function (Z) {
        return y[Z];
      })
    );
  }
  var _e = /\/+/g;
  function ye(c, y) {
    return typeof c == "object" && c !== null && c.key != null
      ? ve("" + c.key)
      : y.toString(36);
  }
  function $e(c, y, Z, le, pe) {
    var xe = typeof c;
    (xe === "undefined" || xe === "boolean") && (c = null);
    var Te = !1;
    if (c === null) Te = !0;
    else
      switch (xe) {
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
        (pe = pe(Te)),
        (c = le === "" ? "." + ye(Te, 0) : le),
        J(pe)
          ? ((Z = ""),
            c != null && (Z = c.replace(_e, "$&/") + "/"),
            $e(pe, y, Z, "", function (ie) {
              return ie;
            }))
          : pe != null &&
            (fe(pe) &&
              (pe = De(
                pe,
                Z +
                  (!pe.key || (Te && Te.key === pe.key)
                    ? ""
                    : ("" + pe.key).replace(_e, "$&/") + "/") +
                  c,
              )),
            y.push(pe)),
        1
      );
    if (((Te = 0), (le = le === "" ? "." : le + ":"), J(c)))
      for (var Fe = 0; Fe < c.length; Fe++) {
        xe = c[Fe];
        var Be = le + ye(xe, Fe);
        Te += $e(xe, y, Z, Be, pe);
      }
    else if (((Be = R(c)), typeof Be == "function"))
      for (c = Be.call(c), Fe = 0; !(xe = c.next()).done;)
        ((xe = xe.value),
          (Be = le + ye(xe, Fe++)),
          (Te += $e(xe, y, Z, Be, pe)));
    else if (xe === "object")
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
  function it(c, y, Z) {
    if (c == null) return c;
    var le = [],
      pe = 0;
    return (
      $e(c, le, "", "", function (xe) {
        return y.call(Z, xe, pe++);
      }),
      le
    );
  }
  function _(c) {
    if (c._status === -1) {
      var y = c._result;
      ((y = y()),
        y.then(
          function (Z) {
            (c._status === 0 || c._status === -1) &&
              ((c._status = 1), (c._result = Z));
          },
          function (Z) {
            (c._status === 0 || c._status === -1) &&
              ((c._status = 2), (c._result = Z));
          },
        ),
        c._status === -1 && ((c._status = 0), (c._result = y)));
    }
    if (c._status === 1) return c._result.default;
    throw c._result;
  }
  var re = { current: null },
    z = { transition: null },
    Y = {
      ReactCurrentDispatcher: re,
      ReactCurrentBatchConfig: z,
      ReactCurrentOwner: Ve,
    };
  function L() {
    throw Error("act(...) is not supported in production builds of React.");
  }
  return (
    (be.Children = {
      map: it,
      forEach: function (c, y, Z) {
        it(
          c,
          function () {
            y.apply(this, arguments);
          },
          Z,
        );
      },
      count: function (c) {
        var y = 0;
        return (
          it(c, function () {
            y++;
          }),
          y
        );
      },
      toArray: function (c) {
        return (
          it(c, function (y) {
            return y;
          }) || []
        );
      },
      only: function (c) {
        if (!fe(c))
          throw Error(
            "React.Children.only expected to receive a single React element child.",
          );
        return c;
      },
    }),
    (be.Component = V),
    (be.Fragment = d),
    (be.Profiler = v),
    (be.PureComponent = ne),
    (be.StrictMode = S),
    (be.Suspense = g),
    (be.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Y),
    (be.act = L),
    (be.cloneElement = function (c, y, Z) {
      if (c == null)
        throw Error(
          "React.cloneElement(...): The argument must be a React element, but you passed " +
            c +
            ".",
        );
      var le = ce({}, c.props),
        pe = c.key,
        xe = c.ref,
        Te = c._owner;
      if (y != null) {
        if (
          (y.ref !== void 0 && ((xe = y.ref), (Te = Ve.current)),
          y.key !== void 0 && (pe = "" + y.key),
          c.type && c.type.defaultProps)
        )
          var Fe = c.type.defaultProps;
        for (Be in y)
          se.call(y, Be) &&
            !Re.hasOwnProperty(Be) &&
            (le[Be] = y[Be] === void 0 && Fe !== void 0 ? Fe[Be] : y[Be]);
      }
      var Be = arguments.length - 2;
      if (Be === 1) le.children = Z;
      else if (1 < Be) {
        Fe = Array(Be);
        for (var ie = 0; ie < Be; ie++) Fe[ie] = arguments[ie + 2];
        le.children = Fe;
      }
      return {
        $$typeof: u,
        type: c.type,
        key: pe,
        ref: xe,
        props: le,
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
    (be.createElement = oe),
    (be.createFactory = function (c) {
      var y = oe.bind(null, c);
      return ((y.type = c), y);
    }),
    (be.createRef = function () {
      return { current: null };
    }),
    (be.forwardRef = function (c) {
      return { $$typeof: $, render: c };
    }),
    (be.isValidElement = fe),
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
      return re.current.useCallback(c, y);
    }),
    (be.useContext = function (c) {
      return re.current.useContext(c);
    }),
    (be.useDebugValue = function () {}),
    (be.useDeferredValue = function (c) {
      return re.current.useDeferredValue(c);
    }),
    (be.useEffect = function (c, y) {
      return re.current.useEffect(c, y);
    }),
    (be.useId = function () {
      return re.current.useId();
    }),
    (be.useImperativeHandle = function (c, y, Z) {
      return re.current.useImperativeHandle(c, y, Z);
    }),
    (be.useInsertionEffect = function (c, y) {
      return re.current.useInsertionEffect(c, y);
    }),
    (be.useLayoutEffect = function (c, y) {
      return re.current.useLayoutEffect(c, y);
    }),
    (be.useMemo = function (c, y) {
      return re.current.useMemo(c, y);
    }),
    (be.useReducer = function (c, y, Z) {
      return re.current.useReducer(c, y, Z);
    }),
    (be.useRef = function (c) {
      return re.current.useRef(c);
    }),
    (be.useState = function (c) {
      return re.current.useState(c);
    }),
    (be.useSyncExternalStore = function (c, y, Z) {
      return re.current.useSyncExternalStore(c, y, Z);
    }),
    (be.useTransition = function () {
      return re.current.useTransition();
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
  if (oc) return Hl;
  oc = 1;
  var u = $s(),
    a = Symbol.for("react.element"),
    d = Symbol.for("react.fragment"),
    S = Object.prototype.hasOwnProperty,
    v = u.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,
    h = { key: !0, ref: !0, __self: !0, __source: !0 };
  function I($, g, F) {
    var T,
      C = {},
      R = null,
      W = null;
    (F !== void 0 && (R = "" + F),
      g.key !== void 0 && (R = "" + g.key),
      g.ref !== void 0 && (W = g.ref));
    for (T in g) S.call(g, T) && !h.hasOwnProperty(T) && (C[T] = g[T]);
    if ($ && $.defaultProps)
      for (T in ((g = $.defaultProps), g)) C[T] === void 0 && (C[T] = g[T]);
    return {
      $$typeof: a,
      type: $,
      key: R,
      ref: W,
      props: C,
      _owner: v.current,
    };
  }
  return ((Hl.Fragment = d), (Hl.jsx = I), (Hl.jsxs = I), Hl);
}
var ic;
function df() {
  return (ic || ((ic = 1), (zs.exports = cf())), zs.exports);
}
var s = df(),
  il = $s();
const M = kc(il);
var Ko = {},
  _s = { exports: {} },
  Zt = {},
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
        function a(z, Y) {
          var L = z.length;
          z.push(Y);
          e: for (; 0 < L;) {
            var c = (L - 1) >>> 1,
              y = z[c];
            if (0 < v(y, Y)) ((z[c] = Y), (z[L] = y), (L = c));
            else break e;
          }
        }
        function d(z) {
          return z.length === 0 ? null : z[0];
        }
        function S(z) {
          if (z.length === 0) return null;
          var Y = z[0],
            L = z.pop();
          if (L !== Y) {
            z[0] = L;
            e: for (var c = 0, y = z.length, Z = y >>> 1; c < Z;) {
              var le = 2 * (c + 1) - 1,
                pe = z[le],
                xe = le + 1,
                Te = z[xe];
              if (0 > v(pe, L))
                xe < y && 0 > v(Te, pe)
                  ? ((z[c] = Te), (z[xe] = L), (c = xe))
                  : ((z[c] = pe), (z[le] = L), (c = le));
              else if (xe < y && 0 > v(Te, L))
                ((z[c] = Te), (z[xe] = L), (c = xe));
              else break e;
            }
          }
          return Y;
        }
        function v(z, Y) {
          var L = z.sortIndex - Y.sortIndex;
          return L !== 0 ? L : z.id - Y.id;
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
          C = null,
          R = 3,
          W = !1,
          ce = !1,
          O = !1,
          V = typeof setTimeout == "function" ? setTimeout : null,
          te = typeof clearTimeout == "function" ? clearTimeout : null,
          ne = typeof setImmediate < "u" ? setImmediate : null;
        typeof navigator < "u" &&
          navigator.scheduling !== void 0 &&
          navigator.scheduling.isInputPending !== void 0 &&
          navigator.scheduling.isInputPending.bind(navigator.scheduling);
        function we(z) {
          for (var Y = d(F); Y !== null;) {
            if (Y.callback === null) S(F);
            else if (Y.startTime <= z)
              (S(F), (Y.sortIndex = Y.expirationTime), a(g, Y));
            else break;
            Y = d(F);
          }
        }
        function J(z) {
          if (((O = !1), we(z), !ce))
            if (d(g) !== null) ((ce = !0), _(se));
            else {
              var Y = d(F);
              Y !== null && re(J, Y.startTime - z);
            }
        }
        function se(z, Y) {
          ((ce = !1), O && ((O = !1), te(oe), (oe = -1)), (W = !0));
          var L = R;
          try {
            for (
              we(Y), C = d(g);
              C !== null && (!(C.expirationTime > Y) || (z && !ve()));
            ) {
              var c = C.callback;
              if (typeof c == "function") {
                ((C.callback = null), (R = C.priorityLevel));
                var y = c(C.expirationTime <= Y);
                ((Y = u.unstable_now()),
                  typeof y == "function"
                    ? (C.callback = y)
                    : C === d(g) && S(g),
                  we(Y));
              } else S(g);
              C = d(g);
            }
            if (C !== null) var Z = !0;
            else {
              var le = d(F);
              (le !== null && re(J, le.startTime - Y), (Z = !1));
            }
            return Z;
          } finally {
            ((C = null), (R = L), (W = !1));
          }
        }
        var Ve = !1,
          Re = null,
          oe = -1,
          De = 5,
          fe = -1;
        function ve() {
          return !(u.unstable_now() - fe < De);
        }
        function _e() {
          if (Re !== null) {
            var z = u.unstable_now();
            fe = z;
            var Y = !0;
            try {
              Y = Re(!0, z);
            } finally {
              Y ? ye() : ((Ve = !1), (Re = null));
            }
          } else Ve = !1;
        }
        var ye;
        if (typeof ne == "function")
          ye = function () {
            ne(_e);
          };
        else if (typeof MessageChannel < "u") {
          var $e = new MessageChannel(),
            it = $e.port2;
          (($e.port1.onmessage = _e),
            (ye = function () {
              it.postMessage(null);
            }));
        } else
          ye = function () {
            V(_e, 0);
          };
        function _(z) {
          ((Re = z), Ve || ((Ve = !0), ye()));
        }
        function re(z, Y) {
          oe = V(function () {
            z(u.unstable_now());
          }, Y);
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
            ce || W || ((ce = !0), _(se));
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
                var Y = 3;
                break;
              default:
                Y = R;
            }
            var L = R;
            R = Y;
            try {
              return z();
            } finally {
              R = L;
            }
          }),
          (u.unstable_pauseExecution = function () {}),
          (u.unstable_requestPaint = function () {}),
          (u.unstable_runWithPriority = function (z, Y) {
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
              return Y();
            } finally {
              R = L;
            }
          }),
          (u.unstable_scheduleCallback = function (z, Y, L) {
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
                callback: Y,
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
                    (O ? (te(oe), (oe = -1)) : (O = !0), re(J, L - c)))
                : ((z.sortIndex = y), a(g, z), ce || W || ((ce = !0), _(se))),
              z
            );
          }),
          (u.unstable_shouldYield = ve),
          (u.unstable_wrapCallback = function (z) {
            var Y = R;
            return function () {
              var L = R;
              R = Y;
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
  if (uc) return Zt;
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
  var S = new Set(),
    v = {};
  function h(e, t) {
    (I(e, t), I(e + "Capture", t));
  }
  function I(e, t) {
    for (v[e] = t, e = 0; e < t.length; e++) S.add(t[e]);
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
    C = {};
  function R(e) {
    return g.call(C, e)
      ? !0
      : g.call(T, e)
        ? !1
        : F.test(e)
          ? (C[e] = !0)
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
  var te = /[\-:]([a-z])/g;
  function ne(e) {
    return e[1].toUpperCase();
  }
  ("accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height"
    .split(" ")
    .forEach(function (e) {
      var t = e.replace(te, ne);
      V[t] = new O(t, 1, !1, e, null, !1, !1);
    }),
    "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type"
      .split(" ")
      .forEach(function (e) {
        var t = e.replace(te, ne);
        V[t] = new O(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
      }),
    ["xml:base", "xml:lang", "xml:space"].forEach(function (e) {
      var t = e.replace(te, ne);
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
  var J = u.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,
    se = Symbol.for("react.element"),
    Ve = Symbol.for("react.portal"),
    Re = Symbol.for("react.fragment"),
    oe = Symbol.for("react.strict_mode"),
    De = Symbol.for("react.profiler"),
    fe = Symbol.for("react.provider"),
    ve = Symbol.for("react.context"),
    _e = Symbol.for("react.forward_ref"),
    ye = Symbol.for("react.suspense"),
    $e = Symbol.for("react.suspense_list"),
    it = Symbol.for("react.memo"),
    _ = Symbol.for("react.lazy"),
    re = Symbol.for("react.offscreen"),
    z = Symbol.iterator;
  function Y(e) {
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
  var Z = !1;
  function le(e, t) {
    if (!e || Z) return "";
    Z = !0;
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
          } catch (k) {
            var r = k;
          }
          Reflect.construct(e, [], t);
        } else {
          try {
            t.call();
          } catch (k) {
            r = k;
          }
          e.call(t.prototype);
        }
      else {
        try {
          throw Error();
        } catch (k) {
          r = k;
        }
        e();
      }
    } catch (k) {
      if (k && r && typeof k.stack == "string") {
        for (
          var l = k.stack.split(`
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
      ((Z = !1), (Error.prepareStackTrace = n));
    }
    return (e = e ? e.displayName || e.name : "") ? y(e) : "";
  }
  function pe(e) {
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
        return ((e = le(e.type, !1)), e);
      case 11:
        return ((e = le(e.type.render, !1)), e);
      case 1:
        return ((e = le(e.type, !0)), e);
      default:
        return "";
    }
  }
  function xe(e) {
    if (e == null) return null;
    if (typeof e == "function") return e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case Re:
        return "Fragment";
      case Ve:
        return "Portal";
      case De:
        return "Profiler";
      case oe:
        return "StrictMode";
      case ye:
        return "Suspense";
      case $e:
        return "SuspenseList";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case ve:
          return (e.displayName || "Context") + ".Consumer";
        case fe:
          return (e._context.displayName || "Context") + ".Provider";
        case _e:
          var t = e.render;
          return (
            (e = e.displayName),
            e ||
              ((e = t.displayName || t.name || ""),
              (e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef")),
            e
          );
        case it:
          return (
            (t = e.displayName || null),
            t !== null ? t : xe(e.type) || "Memo"
          );
        case _:
          ((t = e._payload), (e = e._init));
          try {
            return xe(e(t));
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
        return xe(t);
      case 8:
        return t === oe ? "StrictMode" : "Mode";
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
  function Be(e) {
    var t = e.type;
    return (
      (e = e.nodeName) &&
      e.toLowerCase() === "input" &&
      (t === "checkbox" || t === "radio")
    );
  }
  function ie(e) {
    var t = Be(e) ? "checked" : "value",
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
  function st(e) {
    e._valueTracker || (e._valueTracker = ie(e));
  }
  function qe(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(),
      r = "";
    return (
      e && (r = Be(e) ? (e.checked ? "true" : "false") : e.value),
      (e = r),
      e !== n ? (t.setValue(e), !0) : !1
    );
  }
  function Le(e) {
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
  function Xe(e, t) {
    var n = t.checked;
    return L({}, t, {
      defaultChecked: void 0,
      defaultValue: void 0,
      value: void 0,
      checked: n ?? e._wrapperState.initialChecked,
    });
  }
  function Mt(e, t) {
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
  function Pt(e, t) {
    ((t = t.checked), t != null && we(e, "checked", t, !1));
  }
  function Pe(e, t) {
    Pt(e, t);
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
  function on(e, t, n) {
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
    (t !== "number" || Le(e.ownerDocument) !== e) &&
      (n == null
        ? (e.defaultValue = "" + e._wrapperState.initialValue)
        : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
  }
  var xt = Array.isArray;
  function zt(e, t, n, r) {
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
  function vn(e, t) {
    if (t.dangerouslySetInnerHTML != null) throw Error(d(91));
    return L({}, t, {
      value: void 0,
      defaultValue: void 0,
      children: "" + e._wrapperState.initialValue,
    });
  }
  function bn(e, t) {
    var n = t.value;
    if (n == null) {
      if (((n = t.children), (t = t.defaultValue), n != null)) {
        if (t != null) throw Error(d(92));
        if (xt(n)) {
          if (1 < n.length) throw Error(d(93));
          n = n[0];
        }
        t = n;
      }
      (t == null && (t = ""), (n = t));
    }
    e._wrapperState = { initialValue: Fe(n) };
  }
  function Tn(e, t) {
    var n = Fe(t.value),
      r = Fe(t.defaultValue);
    (n != null &&
      ((n = "" + n),
      n !== e.value && (e.value = n),
      t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)),
      r != null && (e.defaultValue = "" + r));
  }
  function Pn(e) {
    var t = e.textContent;
    t === e._wrapperState.initialValue &&
      t !== "" &&
      t !== null &&
      (e.value = t);
  }
  function vr(e) {
    switch (e) {
      case "svg":
        return "http://www.w3.org/2000/svg";
      case "math":
        return "http://www.w3.org/1998/Math/MathML";
      default:
        return "http://www.w3.org/1999/xhtml";
    }
  }
  function Yn(e, t) {
    return e == null || e === "http://www.w3.org/1999/xhtml"
      ? vr(t)
      : e === "http://www.w3.org/2000/svg" && t === "foreignObject"
        ? "http://www.w3.org/1999/xhtml"
        : e;
  }
  var sn,
    yr = (function (e) {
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
          sn = sn || document.createElement("div"),
            sn.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>",
            t = sn.firstChild;
          e.firstChild;
        )
          e.removeChild(e.firstChild);
        for (; t.firstChild;) e.appendChild(t.firstChild);
      }
    });
  function Fn(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var zn = {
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
    Qn = ["Webkit", "ms", "Moz", "O"];
  Object.keys(zn).forEach(function (e) {
    Qn.forEach(function (t) {
      ((t = t + e.charAt(0).toUpperCase() + e.substring(1)), (zn[t] = zn[e]));
    });
  });
  function an(e, t, n) {
    return t == null || typeof t == "boolean" || t === ""
      ? ""
      : n || typeof t != "number" || t === 0 || (zn.hasOwnProperty(e) && zn[e])
        ? ("" + t).trim()
        : t + "px";
  }
  function sl(e, t) {
    e = e.style;
    for (var n in t)
      if (t.hasOwnProperty(n)) {
        var r = n.indexOf("--") === 0,
          l = an(n, t[n], r);
        (n === "float" && (n = "cssFloat"),
          r ? e.setProperty(n, l) : (e[n] = l));
      }
  }
  var At = L(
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
  function Rt(e, t) {
    if (t) {
      if (At[e] && (t.children != null || t.dangerouslySetInnerHTML != null))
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
  function Ke(e, t) {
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
  var me = null;
  function un(e) {
    return (
      (e = e.target || e.srcElement || window),
      e.correspondingUseElement && (e = e.correspondingUseElement),
      e.nodeType === 3 ? e.parentNode : e
    );
  }
  var Rn = null,
    yn = null,
    xn = null;
  function Kn(e) {
    if ((e = El(e))) {
      if (typeof Rn != "function") throw Error(d(280));
      var t = e.stateNode;
      t && ((t = uo(t)), Rn(e.stateNode, e.type, t));
    }
  }
  function _r(e) {
    yn ? (xn ? xn.push(e) : (xn = [e])) : (yn = e);
  }
  function Ul() {
    if (yn) {
      var e = yn,
        t = xn;
      if (((xn = yn = null), Kn(e), t)) for (e = 0; e < t.length; e++) Kn(t[e]);
    }
  }
  function Vl(e, t) {
    return e(t);
  }
  function Bl() {}
  var Ir = !1;
  function Xl(e, t, n) {
    if (Ir) return e(t, n);
    Ir = !0;
    try {
      return Vl(e, t, n);
    } finally {
      ((Ir = !1), (yn !== null || xn !== null) && (Bl(), Ul()));
    }
  }
  function Gn(e, t) {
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
  var al = !1;
  if ($)
    try {
      var qt = {};
      (Object.defineProperty(qt, "passive", {
        get: function () {
          al = !0;
        },
      }),
        window.addEventListener("test", qt, qt),
        window.removeEventListener("test", qt, qt));
    } catch {
      al = !1;
    }
  function qo(e, t, n, r, l, o, i, f, p) {
    var k = Array.prototype.slice.call(arguments, 3);
    try {
      t.apply(n, k);
    } catch (b) {
      this.onError(b);
    }
  }
  var Zn = !1,
    qn = null,
    Lr = !1,
    ul = null,
    Jo = {
      onError: function (e) {
        ((Zn = !0), (qn = e));
      },
    };
  function ei(e, t, n, r, l, o, i, f, p) {
    ((Zn = !1), (qn = null), qo.apply(Jo, arguments));
  }
  function ti(e, t, n, r, l, o, i, f, p) {
    if ((ei.apply(this, arguments), Zn)) {
      if (Zn) {
        var k = qn;
        ((Zn = !1), (qn = null));
      } else throw Error(d(198));
      Lr || ((Lr = !0), (ul = k));
    }
  }
  function An(e) {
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
  function Yl(e) {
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
  function Dr(e) {
    if (An(e) !== e) throw Error(d(188));
  }
  function cl(e) {
    var t = e.alternate;
    if (!t) {
      if (((t = An(e)), t === null)) throw Error(d(188));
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
          if (o === n) return (Dr(l), e);
          if (o === r) return (Dr(l), t);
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
  function dl(e) {
    return ((e = cl(e)), e !== null ? fl(e) : null);
  }
  function fl(e) {
    if (e.tag === 5 || e.tag === 6) return e;
    for (e = e.child; e !== null;) {
      var t = fl(e);
      if (t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  var pl = a.unstable_scheduleCallback,
    ml = a.unstable_cancelCallback,
    Ql = a.unstable_shouldYield,
    Kl = a.unstable_requestPaint,
    nt = a.unstable_now,
    Gl = a.unstable_getCurrentPriorityLevel,
    N = a.unstable_ImmediatePriority,
    j = a.unstable_UserBlockingPriority,
    A = a.unstable_NormalPriority,
    de = a.unstable_LowPriority,
    H = a.unstable_IdlePriority,
    Ne = null,
    ge = null;
  function Ce(e) {
    if (ge && typeof ge.onCommitFiberRoot == "function")
      try {
        ge.onCommitFiberRoot(Ne, e, void 0, (e.current.flags & 128) === 128);
      } catch {}
  }
  var ze = Math.clz32 ? Math.clz32 : Ot,
    Se = Math.log,
    Je = Math.LN2;
  function Ot(e) {
    return ((e >>>= 0), e === 0 ? 32 : (31 - ((Se(e) / Je) | 0)) | 0);
  }
  var K = 64,
    Me = 4194304;
  function at(e) {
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
  function je(e, t) {
    var n = e.pendingLanes;
    if (n === 0) return 0;
    var r = 0,
      l = e.suspendedLanes,
      o = e.pingedLanes,
      i = n & 268435455;
    if (i !== 0) {
      var f = i & ~l;
      f !== 0 ? (r = at(f)) : ((o &= i), o !== 0 && (r = at(o)));
    } else ((i = n & ~l), i !== 0 ? (r = at(i)) : o !== 0 && (r = at(o)));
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
        ((n = 31 - ze(t)), (l = 1 << n), (r |= e[n]), (t &= ~l));
    return r;
  }
  function Ye(e, t) {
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
  function $t(e, t) {
    for (
      var n = e.suspendedLanes,
        r = e.pingedLanes,
        l = e.expirationTimes,
        o = e.pendingLanes;
      0 < o;
    ) {
      var i = 31 - ze(o),
        f = 1 << i,
        p = l[i];
      (p === -1
        ? ((f & n) === 0 || (f & r) !== 0) && (l[i] = Ye(f, t))
        : p <= t && (e.expiredLanes |= f),
        (o &= ~f));
    }
  }
  function X(e) {
    return (
      (e = e.pendingLanes & -1073741825),
      e !== 0 ? e : e & 1073741824 ? 1073741824 : 0
    );
  }
  function He() {
    var e = K;
    return ((K <<= 1), (K & 4194240) === 0 && (K = 64), e);
  }
  function rt(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Ue(e, t, n) {
    ((e.pendingLanes |= t),
      t !== 536870912 && ((e.suspendedLanes = 0), (e.pingedLanes = 0)),
      (e = e.eventTimes),
      (t = 31 - ze(t)),
      (e[t] = n));
  }
  function Ct(e, t) {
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
      var l = 31 - ze(n),
        o = 1 << l;
      ((t[l] = 0), (r[l] = -1), (e[l] = -1), (n &= ~o));
    }
  }
  function Qe(e, t) {
    var n = (e.entangledLanes |= t);
    for (e = e.entanglements; n;) {
      var r = 31 - ze(n),
        l = 1 << r;
      ((l & t) | (e[r] & t) && (e[r] |= t), (n &= ~l));
    }
  }
  var ke = 0;
  function _t(e) {
    return (
      (e &= -e),
      1 < e ? (4 < e ? ((e & 268435455) !== 0 ? 16 : 536870912) : 4) : 1
    );
  }
  var dt,
    wt,
    Ae,
    Ge,
    pt,
    Vt = !1,
    Jt = [],
    jt = null,
    wn = null,
    kn = null,
    xr = new Map(),
    Jn = new Map(),
    Et = [],
    Ie =
      "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(
        " ",
      );
  function Wt(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        jt = null;
        break;
      case "dragenter":
      case "dragleave":
        wn = null;
        break;
      case "mouseover":
      case "mouseout":
        kn = null;
        break;
      case "pointerover":
      case "pointerout":
        xr.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Jn.delete(t.pointerId);
    }
  }
  function gt(e, t, n, r, l, o) {
    return e === null || e.nativeEvent !== o
      ? ((e = {
          blockedOn: t,
          domEventName: n,
          eventSystemFlags: r,
          nativeEvent: o,
          targetContainers: [l],
        }),
        t !== null && ((t = El(t)), t !== null && wt(t)),
        e)
      : ((e.eventSystemFlags |= r),
        (t = e.targetContainers),
        l !== null && t.indexOf(l) === -1 && t.push(l),
        e);
  }
  function hl(e, t, n, r, l) {
    switch (t) {
      case "focusin":
        return ((jt = gt(jt, e, t, n, r, l)), !0);
      case "dragenter":
        return ((wn = gt(wn, e, t, n, r, l)), !0);
      case "mouseover":
        return ((kn = gt(kn, e, t, n, r, l)), !0);
      case "pointerover":
        var o = l.pointerId;
        return (xr.set(o, gt(xr.get(o) || null, e, t, n, r, l)), !0);
      case "gotpointercapture":
        return (
          (o = l.pointerId),
          Jn.set(o, gt(Jn.get(o) || null, e, t, n, r, l)),
          !0
        );
    }
    return !1;
  }
  function Fr(e) {
    var t = kr(e.target);
    if (t !== null) {
      var n = An(t);
      if (n !== null) {
        if (((t = n.tag), t === 13)) {
          if (((t = Yl(n)), t !== null)) {
            ((e.blockedOn = t),
              pt(e.priority, function () {
                Ae(n);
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
  function er(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length;) {
      var n = li(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var r = new n.constructor(n.type, n);
        ((me = r), n.target.dispatchEvent(r), (me = null));
      } else return ((t = El(n)), t !== null && wt(t), (e.blockedOn = n), !1);
      t.shift();
    }
    return !0;
  }
  function en(e, t, n) {
    er(e) && n.delete(t);
  }
  function ni() {
    ((Vt = !1),
      jt !== null && er(jt) && (jt = null),
      wn !== null && er(wn) && (wn = null),
      kn !== null && er(kn) && (kn = null),
      xr.forEach(en),
      Jn.forEach(en));
  }
  function tr(e, t) {
    e.blockedOn === t &&
      ((e.blockedOn = null),
      Vt ||
        ((Vt = !0),
        a.unstable_scheduleCallback(a.unstable_NormalPriority, ni)));
  }
  function Bt(e) {
    function t(l) {
      return tr(l, e);
    }
    if (0 < Jt.length) {
      tr(Jt[0], e);
      for (var n = 1; n < Jt.length; n++) {
        var r = Jt[n];
        r.blockedOn === e && (r.blockedOn = null);
      }
    }
    for (
      jt !== null && tr(jt, e),
        wn !== null && tr(wn, e),
        kn !== null && tr(kn, e),
        xr.forEach(t),
        Jn.forEach(t),
        n = 0;
      n < Et.length;
      n++
    )
      ((r = Et[n]), r.blockedOn === e && (r.blockedOn = null));
    for (; 0 < Et.length && ((n = Et[0]), n.blockedOn === null);)
      (Fr(n), n.blockedOn === null && Et.shift());
  }
  var lt = J.ReactCurrentBatchConfig,
    wr = !0;
  function _c(e, t, n, r) {
    var l = ke,
      o = lt.transition;
    lt.transition = null;
    try {
      ((ke = 1), ri(e, t, n, r));
    } finally {
      ((ke = l), (lt.transition = o));
    }
  }
  function Ic(e, t, n, r) {
    var l = ke,
      o = lt.transition;
    lt.transition = null;
    try {
      ((ke = 4), ri(e, t, n, r));
    } finally {
      ((ke = l), (lt.transition = o));
    }
  }
  function ri(e, t, n, r) {
    if (wr) {
      var l = li(e, t, n, r);
      if (l === null) (ki(e, t, r, Zl, n), Wt(e, r));
      else if (hl(l, e, t, n, r)) r.stopPropagation();
      else if ((Wt(e, r), t & 4 && -1 < Ie.indexOf(e))) {
        for (; l !== null;) {
          var o = El(l);
          if (
            (o !== null && dt(o),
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
    if (((Zl = null), (e = un(r)), (e = kr(e)), e !== null))
      if (((t = An(e)), t === null)) e = null;
      else if (((n = t.tag), n === 13)) {
        if (((e = Yl(t)), e !== null)) return e;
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
        switch (Gl()) {
          case N:
            return 1;
          case j:
            return 4;
          case A:
          case de:
            return 16;
          case H:
            return 536870912;
          default:
            return 16;
        }
      default:
        return 16;
    }
  }
  var nr = null,
    oi = null,
    ql = null;
  function Vs() {
    if (ql) return ql;
    var e,
      t = oi,
      n = t.length,
      r,
      l = "value" in nr ? nr.value : nr.textContent,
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
  function tn(e) {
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
  var Ar = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (e) {
        return e.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    ii = tn(Ar),
    gl = L({}, Ar, { view: 0, detail: 0 }),
    Lc = tn(gl),
    si,
    ai,
    vl,
    to = L({}, gl, {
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
          : (e !== vl &&
              (vl && e.type === "mousemove"
                ? ((si = e.screenX - vl.screenX), (ai = e.screenY - vl.screenY))
                : (ai = si = 0),
              (vl = e)),
            si);
      },
      movementY: function (e) {
        return "movementY" in e ? e.movementY : ai;
      },
    }),
    Xs = tn(to),
    Dc = L({}, to, { dataTransfer: 0 }),
    Fc = tn(Dc),
    Ac = L({}, gl, { relatedTarget: 0 }),
    ui = tn(Ac),
    Oc = L({}, Ar, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    $c = tn(Oc),
    Wc = L({}, Ar, {
      clipboardData: function (e) {
        return "clipboardData" in e ? e.clipboardData : window.clipboardData;
      },
    }),
    Hc = tn(Wc),
    Uc = L({}, Ar, { data: 0 }),
    Ys = tn(Uc),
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
  var Qc = L({}, gl, {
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
    Kc = tn(Qc),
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
    Qs = tn(Gc),
    Zc = L({}, gl, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: ci,
    }),
    qc = tn(Zc),
    Jc = L({}, Ar, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    ed = tn(Jc),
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
    nd = tn(td),
    rd = [9, 13, 27, 32],
    di = $ && "CompositionEvent" in window,
    yl = null;
  $ && "documentMode" in document && (yl = document.documentMode);
  var ld = $ && "TextEvent" in window && !yl,
    Ks = $ && (!di || (yl && 8 < yl && 11 >= yl)),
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
  var Or = !1;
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
    if (Or)
      return e === "compositionend" || (!di && qs(e, t))
        ? ((e = Vs()), (ql = oi = nr = null), (Or = !1), e)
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
    (_r(r),
      (t = io(t, "onChange")),
      0 < t.length &&
        ((n = new ii("onChange", "change", null, n, r)),
        e.push({ event: n, listeners: t })));
  }
  var xl = null,
    wl = null;
  function ad(e) {
    xa(e, 0);
  }
  function no(e) {
    var t = Vr(e);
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
    xl && (xl.detachEvent("onpropertychange", oa), (wl = xl = null));
  }
  function oa(e) {
    if (e.propertyName === "value" && no(wl)) {
      var t = [];
      (ta(t, wl, e, un(e)), Xl(ad, t));
    }
  }
  function cd(e, t, n) {
    e === "focusin"
      ? (la(), (xl = t), (wl = n), xl.attachEvent("onpropertychange", oa))
      : e === "focusout" && la();
  }
  function dd(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return no(wl);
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
  var Sn = typeof Object.is == "function" ? Object.is : md;
  function kl(e, t) {
    if (Sn(e, t)) return !0;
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
      if (!g.call(t, l) || !Sn(e[l], t[l])) return !1;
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
    for (var e = window, t = Le(); t instanceof e.HTMLIFrameElement;) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = Le(e.document);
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
    $r = null,
    hi = null,
    Sl = null,
    gi = !1;
  function ca(e, t, n) {
    var r =
      n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    gi ||
      $r == null ||
      $r !== Le(r) ||
      ((r = $r),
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
      (Sl && kl(Sl, r)) ||
        ((Sl = r),
        (r = io(hi, "onSelect")),
        0 < r.length &&
          ((t = new ii("onSelect", "select", null, t, n)),
          e.push({ event: t, listeners: r }),
          (t.target = $r))));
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
  var Wr = {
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
      (delete Wr.animationend.animation,
      delete Wr.animationiteration.animation,
      delete Wr.animationstart.animation),
    "TransitionEvent" in window || delete Wr.transitionend.transition);
  function lo(e) {
    if (vi[e]) return vi[e];
    if (!Wr[e]) return e;
    var t = Wr[e],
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
  function rr(e, t) {
    (ga.set(e, t), h(t, [e]));
  }
  for (var yi = 0; yi < va.length; yi++) {
    var xi = va[yi],
      vd = xi.toLowerCase(),
      yd = xi[0].toUpperCase() + xi.slice(1);
    rr(vd, "on" + yd);
  }
  (rr(fa, "onAnimationEnd"),
    rr(pa, "onAnimationIteration"),
    rr(ma, "onAnimationStart"),
    rr("dblclick", "onDoubleClick"),
    rr("focusin", "onFocus"),
    rr("focusout", "onBlur"),
    rr(ha, "onTransitionEnd"),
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
  var Nl =
      "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " ",
      ),
    xd = new Set(
      "cancel close invalid load scroll toggle".split(" ").concat(Nl),
    );
  function ya(e, t, n) {
    var r = e.type || "unknown-event";
    ((e.currentTarget = n), ti(r, t, void 0, e), (e.currentTarget = null));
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
              k = f.currentTarget;
            if (((f = f.listener), p !== o && l.isPropagationStopped()))
              break e;
            (ya(l, f, k), (o = p));
          }
        else
          for (i = 0; i < r.length; i++) {
            if (
              ((f = r[i]),
              (p = f.instance),
              (k = f.currentTarget),
              (f = f.listener),
              p !== o && l.isPropagationStopped())
            )
              break e;
            (ya(l, f, k), (o = p));
          }
      }
    }
    if (Lr) throw ((e = ul), (Lr = !1), (ul = null), e);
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
  function Ml(e) {
    if (!e[oo]) {
      ((e[oo] = !0),
        S.forEach(function (n) {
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
      !al ||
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
            if (((i = kr(f)), i === null)) return;
            if (((p = i.tag), p === 5 || p === 6)) {
              r = o = i;
              continue e;
            }
            f = f.parentNode;
          }
        }
        r = r.return;
      }
    Xl(function () {
      var k = o,
        b = un(n),
        P = [];
      e: {
        var E = ga.get(e);
        if (E !== void 0) {
          var U = ii,
            G = e;
          switch (e) {
            case "keypress":
              if (Jl(n) === 0) break e;
            case "keydown":
            case "keyup":
              U = Kc;
              break;
            case "focusin":
              ((G = "focus"), (U = ui));
              break;
            case "focusout":
              ((G = "blur"), (U = ui));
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
              U = Hc;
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
          var q = (t & 4) !== 0,
            mt = !q && e === "scroll",
            x = q ? (E !== null ? E + "Capture" : null) : E;
          q = [];
          for (var m = k, w; m !== null;) {
            w = m;
            var D = w.stateNode;
            if (
              (w.tag === 5 &&
                D !== null &&
                ((w = D),
                x !== null &&
                  ((D = Gn(m, x)), D != null && q.push(Cl(m, D, w)))),
              mt)
            )
              break;
            m = m.return;
          }
          0 < q.length &&
            ((E = new U(E, G, null, n, b)), P.push({ event: E, listeners: q }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (
            ((E = e === "mouseover" || e === "pointerover"),
            (U = e === "mouseout" || e === "pointerout"),
            E &&
              n !== me &&
              (G = n.relatedTarget || n.fromElement) &&
              (kr(G) || G[On]))
          )
            break e;
          if (
            (U || E) &&
            ((E =
              b.window === b
                ? b
                : (E = b.ownerDocument)
                  ? E.defaultView || E.parentWindow
                  : window),
            U
              ? ((G = n.relatedTarget || n.toElement),
                (U = k),
                (G = G ? kr(G) : null),
                G !== null &&
                  ((mt = An(G)), G !== mt || (G.tag !== 5 && G.tag !== 6)) &&
                  (G = null))
              : ((U = null), (G = k)),
            U !== G)
          ) {
            if (
              ((q = Xs),
              (D = "onMouseLeave"),
              (x = "onMouseEnter"),
              (m = "mouse"),
              (e === "pointerout" || e === "pointerover") &&
                ((q = Qs),
                (D = "onPointerLeave"),
                (x = "onPointerEnter"),
                (m = "pointer")),
              (mt = U == null ? E : Vr(U)),
              (w = G == null ? E : Vr(G)),
              (E = new q(D, m + "leave", U, n, b)),
              (E.target = mt),
              (E.relatedTarget = w),
              (D = null),
              kr(b) === k &&
                ((q = new q(x, m + "enter", G, n, b)),
                (q.target = w),
                (q.relatedTarget = mt),
                (D = q)),
              (mt = D),
              U && G)
            )
              t: {
                for (q = U, x = G, m = 0, w = q; w; w = Hr(w)) m++;
                for (w = 0, D = x; D; D = Hr(D)) w++;
                for (; 0 < m - w;) ((q = Hr(q)), m--);
                for (; 0 < w - m;) ((x = Hr(x)), w--);
                for (; m--;) {
                  if (q === x || (x !== null && q === x.alternate)) break t;
                  ((q = Hr(q)), (x = Hr(x)));
                }
                q = null;
              }
            else q = null;
            (U !== null && ka(P, E, U, q, !1),
              G !== null && mt !== null && ka(P, mt, G, q, !0));
          }
        }
        e: {
          if (
            ((E = k ? Vr(k) : window),
            (U = E.nodeName && E.nodeName.toLowerCase()),
            U === "select" || (U === "input" && E.type === "file"))
          )
            var ee = ud;
          else if (ea(E))
            if (na) ee = pd;
            else {
              ee = dd;
              var ae = cd;
            }
          else
            (U = E.nodeName) &&
              U.toLowerCase() === "input" &&
              (E.type === "checkbox" || E.type === "radio") &&
              (ee = fd);
          if (ee && (ee = ee(e, k))) {
            ta(P, ee, n, b);
            break e;
          }
          (ae && ae(e, E, k),
            e === "focusout" &&
              (ae = E._wrapperState) &&
              ae.controlled &&
              E.type === "number" &&
              B(E, "number", E.value));
        }
        switch (((ae = k ? Vr(k) : window), e)) {
          case "focusin":
            (ea(ae) || ae.contentEditable === "true") &&
              (($r = ae), (hi = k), (Sl = null));
            break;
          case "focusout":
            Sl = hi = $r = null;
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
          Or
            ? qs(e, n) && (he = "onCompositionEnd")
            : e === "keydown" &&
              n.keyCode === 229 &&
              (he = "onCompositionStart");
        (he &&
          (Ks &&
            n.locale !== "ko" &&
            (Or || he !== "onCompositionStart"
              ? he === "onCompositionEnd" && Or && (ue = Vs())
              : ((nr = b),
                (oi = "value" in nr ? nr.value : nr.textContent),
                (Or = !0))),
          (ae = io(k, he)),
          0 < ae.length &&
            ((he = new Ys(he, e, null, n, b)),
            P.push({ event: he, listeners: ae }),
            ue
              ? (he.data = ue)
              : ((ue = Js(n)), ue !== null && (he.data = ue)))),
          (ue = ld ? od(e, n) : id(e, n)) &&
            ((k = io(k, "onBeforeInput")),
            0 < k.length &&
              ((b = new Ys("onBeforeInput", "beforeinput", null, n, b)),
              P.push({ event: b, listeners: k }),
              (b.data = ue))));
      }
      xa(P, t);
    });
  }
  function Cl(e, t, n) {
    return { instance: e, listener: t, currentTarget: n };
  }
  function io(e, t) {
    for (var n = t + "Capture", r = []; e !== null;) {
      var l = e,
        o = l.stateNode;
      (l.tag === 5 &&
        o !== null &&
        ((l = o),
        (o = Gn(e, n)),
        o != null && r.unshift(Cl(e, o, l)),
        (o = Gn(e, t)),
        o != null && r.push(Cl(e, o, l))),
        (e = e.return));
    }
    return r;
  }
  function Hr(e) {
    if (e === null) return null;
    do e = e.return;
    while (e && e.tag !== 5);
    return e || null;
  }
  function ka(e, t, n, r, l) {
    for (var o = t._reactName, i = []; n !== null && n !== r;) {
      var f = n,
        p = f.alternate,
        k = f.stateNode;
      if (p !== null && p === r) break;
      (f.tag === 5 &&
        k !== null &&
        ((f = k),
        l
          ? ((p = Gn(n, o)), p != null && i.unshift(Cl(n, p, f)))
          : l || ((p = Gn(n, o)), p != null && i.push(Cl(n, p, f)))),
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
  function Mi(e, t) {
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
  var Ci = typeof setTimeout == "function" ? setTimeout : void 0,
    Sd = typeof clearTimeout == "function" ? clearTimeout : void 0,
    Na = typeof Promise == "function" ? Promise : void 0,
    Nd =
      typeof queueMicrotask == "function"
        ? queueMicrotask
        : typeof Na < "u"
          ? function (e) {
              return Na.resolve(null).then(e).catch(Md);
            }
          : Ci;
  function Md(e) {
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
            (e.removeChild(l), Bt(t));
            return;
          }
          r--;
        } else (n !== "$" && n !== "$?" && n !== "$!") || r++;
      n = l;
    } while (n);
    Bt(t);
  }
  function lr(e) {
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
  function Ma(e) {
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
  var Ur = Math.random().toString(36).slice(2),
    _n = "__reactFiber$" + Ur,
    jl = "__reactProps$" + Ur,
    On = "__reactContainer$" + Ur,
    Ei = "__reactEvents$" + Ur,
    Cd = "__reactListeners$" + Ur,
    jd = "__reactHandles$" + Ur;
  function kr(e) {
    var t = e[_n];
    if (t) return t;
    for (var n = e.parentNode; n;) {
      if ((t = n[On] || n[_n])) {
        if (
          ((n = t.alternate),
          t.child !== null || (n !== null && n.child !== null))
        )
          for (e = Ma(e); e !== null;) {
            if ((n = e[_n])) return n;
            e = Ma(e);
          }
        return t;
      }
      ((e = n), (n = e.parentNode));
    }
    return null;
  }
  function El(e) {
    return (
      (e = e[_n] || e[On]),
      !e || (e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3)
        ? null
        : e
    );
  }
  function Vr(e) {
    if (e.tag === 5 || e.tag === 6) return e.stateNode;
    throw Error(d(33));
  }
  function uo(e) {
    return e[jl] || null;
  }
  var bi = [],
    Br = -1;
  function or(e) {
    return { current: e };
  }
  function tt(e) {
    0 > Br || ((e.current = bi[Br]), (bi[Br] = null), Br--);
  }
  function Ze(e, t) {
    (Br++, (bi[Br] = e.current), (e.current = t));
  }
  var ir = {},
    It = or(ir),
    Xt = or(!1),
    Sr = ir;
  function Xr(e, t) {
    var n = e.type.contextTypes;
    if (!n) return ir;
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
  function Yt(e) {
    return ((e = e.childContextTypes), e != null);
  }
  function co() {
    (tt(Xt), tt(It));
  }
  function Ca(e, t, n) {
    if (It.current !== ir) throw Error(d(168));
    (Ze(It, t), Ze(Xt, n));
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
        ir),
      (Sr = It.current),
      Ze(It, e),
      Ze(Xt, Xt.current),
      !0
    );
  }
  function Ea(e, t, n) {
    var r = e.stateNode;
    if (!r) throw Error(d(169));
    (n
      ? ((e = ja(e, t, Sr)),
        (r.__reactInternalMemoizedMergedChildContext = e),
        tt(Xt),
        tt(It),
        Ze(It, e))
      : tt(Xt),
      Ze(Xt, n));
  }
  var $n = null,
    po = !1,
    Ti = !1;
  function ba(e) {
    $n === null ? ($n = [e]) : $n.push(e);
  }
  function Ed(e) {
    ((po = !0), ba(e));
  }
  function sr() {
    if (!Ti && $n !== null) {
      Ti = !0;
      var e = 0,
        t = ke;
      try {
        var n = $n;
        for (ke = 1; e < n.length; e++) {
          var r = n[e];
          do r = r(!0);
          while (r !== null);
        }
        (($n = null), (po = !1));
      } catch (l) {
        throw ($n !== null && ($n = $n.slice(e + 1)), pl(N, sr), l);
      } finally {
        ((ke = t), (Ti = !1));
      }
    }
    return null;
  }
  var Yr = [],
    Qr = 0,
    mo = null,
    ho = 0,
    cn = [],
    dn = 0,
    Nr = null,
    Wn = 1,
    Hn = "";
  function Mr(e, t) {
    ((Yr[Qr++] = ho), (Yr[Qr++] = mo), (mo = e), (ho = t));
  }
  function Ta(e, t, n) {
    ((cn[dn++] = Wn), (cn[dn++] = Hn), (cn[dn++] = Nr), (Nr = e));
    var r = Wn;
    e = Hn;
    var l = 32 - ze(r) - 1;
    ((r &= ~(1 << l)), (n += 1));
    var o = 32 - ze(t) + l;
    if (30 < o) {
      var i = l - (l % 5);
      ((o = (r & ((1 << i) - 1)).toString(32)),
        (r >>= i),
        (l -= i),
        (Wn = (1 << (32 - ze(t) + l)) | (n << l) | r),
        (Hn = o + e));
    } else ((Wn = (1 << o) | (n << l) | r), (Hn = e));
  }
  function Pi(e) {
    e.return !== null && (Mr(e, 1), Ta(e, 1, 0));
  }
  function zi(e) {
    for (; e === mo;)
      ((mo = Yr[--Qr]), (Yr[Qr] = null), (ho = Yr[--Qr]), (Yr[Qr] = null));
    for (; e === Nr;)
      ((Nr = cn[--dn]),
        (cn[dn] = null),
        (Hn = cn[--dn]),
        (cn[dn] = null),
        (Wn = cn[--dn]),
        (cn[dn] = null));
  }
  var nn = null,
    rn = null,
    ot = !1,
    Nn = null;
  function Pa(e, t) {
    var n = hn(5, null, null, 0);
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
            ? ((e.stateNode = t), (nn = e), (rn = lr(t.firstChild)), !0)
            : !1
        );
      case 6:
        return (
          (t = e.pendingProps === "" || t.nodeType !== 3 ? null : t),
          t !== null ? ((e.stateNode = t), (nn = e), (rn = null), !0) : !1
        );
      case 13:
        return (
          (t = t.nodeType !== 8 ? null : t),
          t !== null
            ? ((n = Nr !== null ? { id: Wn, overflow: Hn } : null),
              (e.memoizedState = {
                dehydrated: t,
                treeContext: n,
                retryLane: 1073741824,
              }),
              (n = hn(18, null, null, 0)),
              (n.stateNode = t),
              (n.return = e),
              (e.child = n),
              (nn = e),
              (rn = null),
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
    if (ot) {
      var t = rn;
      if (t) {
        var n = t;
        if (!za(e, t)) {
          if (Ri(e)) throw Error(d(418));
          t = lr(n.nextSibling);
          var r = nn;
          t && za(e, t)
            ? Pa(r, n)
            : ((e.flags = (e.flags & -4097) | 2), (ot = !1), (nn = e));
        }
      } else {
        if (Ri(e)) throw Error(d(418));
        ((e.flags = (e.flags & -4097) | 2), (ot = !1), (nn = e));
      }
    }
  }
  function Ra(e) {
    for (
      e = e.return;
      e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13;
    )
      e = e.return;
    nn = e;
  }
  function go(e) {
    if (e !== nn) return !1;
    if (!ot) return (Ra(e), (ot = !0), !1);
    var t;
    if (
      ((t = e.tag !== 3) &&
        !(t = e.tag !== 5) &&
        ((t = e.type),
        (t = t !== "head" && t !== "body" && !Mi(e.type, e.memoizedProps))),
      t && (t = rn))
    ) {
      if (Ri(e)) throw (_a(), Error(d(418)));
      for (; t;) (Pa(e, t), (t = lr(t.nextSibling)));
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
                rn = lr(e.nextSibling);
                break e;
              }
              t--;
            } else (n !== "$" && n !== "$!" && n !== "$?") || t++;
          }
          e = e.nextSibling;
        }
        rn = null;
      }
    } else rn = nn ? lr(e.stateNode.nextSibling) : null;
    return !0;
  }
  function _a() {
    for (var e = rn; e;) e = lr(e.nextSibling);
  }
  function Kr() {
    ((rn = nn = null), (ot = !1));
  }
  function Ii(e) {
    Nn === null ? (Nn = [e]) : Nn.push(e);
  }
  var bd = J.ReactCurrentBatchConfig;
  function bl(e, t, n) {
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
        var w = x.deletions;
        w === null ? ((x.deletions = [m]), (x.flags |= 16)) : w.push(m);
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
      return ((x = hr(x, m)), (x.index = 0), (x.sibling = null), x);
    }
    function o(x, m, w) {
      return (
        (x.index = w),
        e
          ? ((w = x.alternate),
            w !== null
              ? ((w = w.index), w < m ? ((x.flags |= 2), m) : w)
              : ((x.flags |= 2), m))
          : ((x.flags |= 1048576), m)
      );
    }
    function i(x) {
      return (e && x.alternate === null && (x.flags |= 2), x);
    }
    function f(x, m, w, D) {
      return m === null || m.tag !== 6
        ? ((m = Cs(w, x.mode, D)), (m.return = x), m)
        : ((m = l(m, w)), (m.return = x), m);
    }
    function p(x, m, w, D) {
      var ee = w.type;
      return ee === Re
        ? b(x, m, w.props.children, D, w.key)
        : m !== null &&
            (m.elementType === ee ||
              (typeof ee == "object" &&
                ee !== null &&
                ee.$$typeof === _ &&
                Ia(ee) === m.type))
          ? ((D = l(m, w.props)), (D.ref = bl(x, m, w)), (D.return = x), D)
          : ((D = Wo(w.type, w.key, w.props, null, x.mode, D)),
            (D.ref = bl(x, m, w)),
            (D.return = x),
            D);
    }
    function k(x, m, w, D) {
      return m === null ||
        m.tag !== 4 ||
        m.stateNode.containerInfo !== w.containerInfo ||
        m.stateNode.implementation !== w.implementation
        ? ((m = js(w, x.mode, D)), (m.return = x), m)
        : ((m = l(m, w.children || [])), (m.return = x), m);
    }
    function b(x, m, w, D, ee) {
      return m === null || m.tag !== 7
        ? ((m = Rr(w, x.mode, D, ee)), (m.return = x), m)
        : ((m = l(m, w)), (m.return = x), m);
    }
    function P(x, m, w) {
      if ((typeof m == "string" && m !== "") || typeof m == "number")
        return ((m = Cs("" + m, x.mode, w)), (m.return = x), m);
      if (typeof m == "object" && m !== null) {
        switch (m.$$typeof) {
          case se:
            return (
              (w = Wo(m.type, m.key, m.props, null, x.mode, w)),
              (w.ref = bl(x, null, m)),
              (w.return = x),
              w
            );
          case Ve:
            return ((m = js(m, x.mode, w)), (m.return = x), m);
          case _:
            var D = m._init;
            return P(x, D(m._payload), w);
        }
        if (xt(m) || Y(m))
          return ((m = Rr(m, x.mode, w, null)), (m.return = x), m);
        vo(x, m);
      }
      return null;
    }
    function E(x, m, w, D) {
      var ee = m !== null ? m.key : null;
      if ((typeof w == "string" && w !== "") || typeof w == "number")
        return ee !== null ? null : f(x, m, "" + w, D);
      if (typeof w == "object" && w !== null) {
        switch (w.$$typeof) {
          case se:
            return w.key === ee ? p(x, m, w, D) : null;
          case Ve:
            return w.key === ee ? k(x, m, w, D) : null;
          case _:
            return ((ee = w._init), E(x, m, ee(w._payload), D));
        }
        if (xt(w) || Y(w)) return ee !== null ? null : b(x, m, w, D, null);
        vo(x, w);
      }
      return null;
    }
    function U(x, m, w, D, ee) {
      if ((typeof D == "string" && D !== "") || typeof D == "number")
        return ((x = x.get(w) || null), f(m, x, "" + D, ee));
      if (typeof D == "object" && D !== null) {
        switch (D.$$typeof) {
          case se:
            return (
              (x = x.get(D.key === null ? w : D.key) || null),
              p(m, x, D, ee)
            );
          case Ve:
            return (
              (x = x.get(D.key === null ? w : D.key) || null),
              k(m, x, D, ee)
            );
          case _:
            var ae = D._init;
            return U(x, m, w, ae(D._payload), ee);
        }
        if (xt(D) || Y(D))
          return ((x = x.get(w) || null), b(m, x, D, ee, null));
        vo(m, D);
      }
      return null;
    }
    function G(x, m, w, D) {
      for (
        var ee = null, ae = null, ue = m, he = (m = 0), Nt = null;
        ue !== null && he < w.length;
        he++
      ) {
        ue.index > he ? ((Nt = ue), (ue = null)) : (Nt = ue.sibling);
        var We = E(x, ue, w[he], D);
        if (We === null) {
          ue === null && (ue = Nt);
          break;
        }
        (e && ue && We.alternate === null && t(x, ue),
          (m = o(We, m, he)),
          ae === null ? (ee = We) : (ae.sibling = We),
          (ae = We),
          (ue = Nt));
      }
      if (he === w.length) return (n(x, ue), ot && Mr(x, he), ee);
      if (ue === null) {
        for (; he < w.length; he++)
          ((ue = P(x, w[he], D)),
            ue !== null &&
              ((m = o(ue, m, he)),
              ae === null ? (ee = ue) : (ae.sibling = ue),
              (ae = ue)));
        return (ot && Mr(x, he), ee);
      }
      for (ue = r(x, ue); he < w.length; he++)
        ((Nt = U(ue, x, he, w[he], D)),
          Nt !== null &&
            (e &&
              Nt.alternate !== null &&
              ue.delete(Nt.key === null ? he : Nt.key),
            (m = o(Nt, m, he)),
            ae === null ? (ee = Nt) : (ae.sibling = Nt),
            (ae = Nt)));
      return (
        e &&
          ue.forEach(function (gr) {
            return t(x, gr);
          }),
        ot && Mr(x, he),
        ee
      );
    }
    function q(x, m, w, D) {
      var ee = Y(w);
      if (typeof ee != "function") throw Error(d(150));
      if (((w = ee.call(w)), w == null)) throw Error(d(151));
      for (
        var ae = (ee = null), ue = m, he = (m = 0), Nt = null, We = w.next();
        ue !== null && !We.done;
        he++, We = w.next()
      ) {
        ue.index > he ? ((Nt = ue), (ue = null)) : (Nt = ue.sibling);
        var gr = E(x, ue, We.value, D);
        if (gr === null) {
          ue === null && (ue = Nt);
          break;
        }
        (e && ue && gr.alternate === null && t(x, ue),
          (m = o(gr, m, he)),
          ae === null ? (ee = gr) : (ae.sibling = gr),
          (ae = gr),
          (ue = Nt));
      }
      if (We.done) return (n(x, ue), ot && Mr(x, he), ee);
      if (ue === null) {
        for (; !We.done; he++, We = w.next())
          ((We = P(x, We.value, D)),
            We !== null &&
              ((m = o(We, m, he)),
              ae === null ? (ee = We) : (ae.sibling = We),
              (ae = We)));
        return (ot && Mr(x, he), ee);
      }
      for (ue = r(x, ue); !We.done; he++, We = w.next())
        ((We = U(ue, x, he, We.value, D)),
          We !== null &&
            (e &&
              We.alternate !== null &&
              ue.delete(We.key === null ? he : We.key),
            (m = o(We, m, he)),
            ae === null ? (ee = We) : (ae.sibling = We),
            (ae = We)));
      return (
        e &&
          ue.forEach(function (af) {
            return t(x, af);
          }),
        ot && Mr(x, he),
        ee
      );
    }
    function mt(x, m, w, D) {
      if (
        (typeof w == "object" &&
          w !== null &&
          w.type === Re &&
          w.key === null &&
          (w = w.props.children),
        typeof w == "object" && w !== null)
      ) {
        switch (w.$$typeof) {
          case se:
            e: {
              for (var ee = w.key, ae = m; ae !== null;) {
                if (ae.key === ee) {
                  if (((ee = w.type), ee === Re)) {
                    if (ae.tag === 7) {
                      (n(x, ae.sibling),
                        (m = l(ae, w.props.children)),
                        (m.return = x),
                        (x = m));
                      break e;
                    }
                  } else if (
                    ae.elementType === ee ||
                    (typeof ee == "object" &&
                      ee !== null &&
                      ee.$$typeof === _ &&
                      Ia(ee) === ae.type)
                  ) {
                    (n(x, ae.sibling),
                      (m = l(ae, w.props)),
                      (m.ref = bl(x, ae, w)),
                      (m.return = x),
                      (x = m));
                    break e;
                  }
                  n(x, ae);
                  break;
                } else t(x, ae);
                ae = ae.sibling;
              }
              w.type === Re
                ? ((m = Rr(w.props.children, x.mode, D, w.key)),
                  (m.return = x),
                  (x = m))
                : ((D = Wo(w.type, w.key, w.props, null, x.mode, D)),
                  (D.ref = bl(x, m, w)),
                  (D.return = x),
                  (x = D));
            }
            return i(x);
          case Ve:
            e: {
              for (ae = w.key; m !== null;) {
                if (m.key === ae)
                  if (
                    m.tag === 4 &&
                    m.stateNode.containerInfo === w.containerInfo &&
                    m.stateNode.implementation === w.implementation
                  ) {
                    (n(x, m.sibling),
                      (m = l(m, w.children || [])),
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
              ((m = js(w, x.mode, D)), (m.return = x), (x = m));
            }
            return i(x);
          case _:
            return ((ae = w._init), mt(x, m, ae(w._payload), D));
        }
        if (xt(w)) return G(x, m, w, D);
        if (Y(w)) return q(x, m, w, D);
        vo(x, w);
      }
      return (typeof w == "string" && w !== "") || typeof w == "number"
        ? ((w = "" + w),
          m !== null && m.tag === 6
            ? (n(x, m.sibling), (m = l(m, w)), (m.return = x), (x = m))
            : (n(x, m), (m = Cs(w, x.mode, D)), (m.return = x), (x = m)),
          i(x))
        : n(x, m);
    }
    return mt;
  }
  var Gr = La(!0),
    Da = La(!1),
    yo = or(null),
    xo = null,
    Zr = null,
    Li = null;
  function Di() {
    Li = Zr = xo = null;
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
  function qr(e, t) {
    ((xo = e),
      (Li = Zr = null),
      (e = e.dependencies),
      e !== null &&
        e.firstContext !== null &&
        ((e.lanes & t) !== 0 && (Qt = !0), (e.firstContext = null)));
  }
  function fn(e) {
    var t = e._currentValue;
    if (Li !== e)
      if (((e = { context: e, memoizedValue: t, next: null }), Zr === null)) {
        if (xo === null) throw Error(d(308));
        ((Zr = e), (xo.dependencies = { lanes: 0, firstContext: e }));
      } else Zr = Zr.next = e;
    return t;
  }
  var Cr = null;
  function Oi(e) {
    Cr === null ? (Cr = [e]) : Cr.push(e);
  }
  function Fa(e, t, n, r) {
    var l = t.interleaved;
    return (
      l === null ? ((n.next = n), Oi(t)) : ((n.next = l.next), (l.next = n)),
      (t.interleaved = n),
      Un(e, r)
    );
  }
  function Un(e, t) {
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
  var ar = !1;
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
  function Vn(e, t) {
    return {
      eventTime: e,
      lane: t,
      tag: 0,
      payload: null,
      callback: null,
      next: null,
    };
  }
  function ur(e, t, n) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (((r = r.shared), (Oe & 2) !== 0)) {
      var l = r.pending;
      return (
        l === null ? (t.next = t) : ((t.next = l.next), (l.next = t)),
        (r.pending = t),
        Un(e, n)
      );
    }
    return (
      (l = r.interleaved),
      l === null ? ((t.next = t), Oi(r)) : ((t.next = l.next), (l.next = t)),
      (r.interleaved = t),
      Un(e, n)
    );
  }
  function wo(e, t, n) {
    if (
      ((t = t.updateQueue), t !== null && ((t = t.shared), (n & 4194240) !== 0))
    ) {
      var r = t.lanes;
      ((r &= e.pendingLanes), (n |= r), (t.lanes = n), Qe(e, n));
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
    ar = !1;
    var o = l.firstBaseUpdate,
      i = l.lastBaseUpdate,
      f = l.shared.pending;
    if (f !== null) {
      l.shared.pending = null;
      var p = f,
        k = p.next;
      ((p.next = null), i === null ? (o = k) : (i.next = k), (i = p));
      var b = e.alternate;
      b !== null &&
        ((b = b.updateQueue),
        (f = b.lastBaseUpdate),
        f !== i &&
          (f === null ? (b.firstBaseUpdate = k) : (f.next = k),
          (b.lastBaseUpdate = p)));
    }
    if (o !== null) {
      var P = l.baseState;
      ((i = 0), (b = k = p = null), (f = o));
      do {
        var E = f.lane,
          U = f.eventTime;
        if ((r & E) === E) {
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
            var G = e,
              q = f;
            switch (((E = t), (U = n), q.tag)) {
              case 1:
                if (((G = q.payload), typeof G == "function")) {
                  P = G.call(U, P, E);
                  break e;
                }
                P = G;
                break e;
              case 3:
                G.flags = (G.flags & -65537) | 128;
              case 0:
                if (
                  ((G = q.payload),
                  (E = typeof G == "function" ? G.call(U, P, E) : G),
                  E == null)
                )
                  break e;
                P = L({}, P, E);
                break e;
              case 2:
                ar = !0;
            }
          }
          f.callback !== null &&
            f.lane !== 0 &&
            ((e.flags |= 64),
            (E = l.effects),
            E === null ? (l.effects = [f]) : E.push(f));
        } else
          ((U = {
            eventTime: U,
            lane: E,
            tag: f.tag,
            payload: f.payload,
            callback: f.callback,
            next: null,
          }),
            b === null ? ((k = b = U), (p = P)) : (b = b.next = U),
            (i |= E));
        if (((f = f.next), f === null)) {
          if (((f = l.shared.pending), f === null)) break;
          ((E = f),
            (f = E.next),
            (E.next = null),
            (l.lastBaseUpdate = E),
            (l.shared.pending = null));
        }
      } while (!0);
      if (
        (b === null && (p = P),
        (l.baseState = p),
        (l.firstBaseUpdate = k),
        (l.lastBaseUpdate = b),
        (t = l.shared.interleaved),
        t !== null)
      ) {
        l = t;
        do ((i |= l.lane), (l = l.next));
        while (l !== t);
      } else o === null && (l.shared.lanes = 0);
      ((br |= i), (e.lanes = i), (e.memoizedState = P));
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
  var Tl = {},
    In = or(Tl),
    Pl = or(Tl),
    zl = or(Tl);
  function jr(e) {
    if (e === Tl) throw Error(d(174));
    return e;
  }
  function Wi(e, t) {
    switch ((Ze(zl, t), Ze(Pl, e), Ze(In, Tl), (e = t.nodeType), e)) {
      case 9:
      case 11:
        t = (t = t.documentElement) ? t.namespaceURI : Yn(null, "");
        break;
      default:
        ((e = e === 8 ? t.parentNode : t),
          (t = e.namespaceURI || null),
          (e = e.tagName),
          (t = Yn(t, e)));
    }
    (tt(In), Ze(In, t));
  }
  function Jr() {
    (tt(In), tt(Pl), tt(zl));
  }
  function Wa(e) {
    jr(zl.current);
    var t = jr(In.current),
      n = Yn(t, e.type);
    t !== n && (Ze(Pl, e), Ze(In, n));
  }
  function Hi(e) {
    Pl.current === e && (tt(In), tt(Pl));
  }
  var ut = or(0);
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
  var No = J.ReactCurrentDispatcher,
    Bi = J.ReactCurrentBatchConfig,
    Er = 0,
    ct = null,
    vt = null,
    kt = null,
    Mo = !1,
    Rl = !1,
    _l = 0,
    Td = 0;
  function Lt() {
    throw Error(d(321));
  }
  function Xi(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!Sn(e[n], t[n])) return !1;
    return !0;
  }
  function Yi(e, t, n, r, l, o) {
    if (
      ((Er = o),
      (ct = t),
      (t.memoizedState = null),
      (t.updateQueue = null),
      (t.lanes = 0),
      (No.current = e === null || e.memoizedState === null ? _d : Id),
      (e = n(r, l)),
      Rl)
    ) {
      o = 0;
      do {
        if (((Rl = !1), (_l = 0), 25 <= o)) throw Error(d(301));
        ((o += 1),
          (kt = vt = null),
          (t.updateQueue = null),
          (No.current = Ld),
          (e = n(r, l)));
      } while (Rl);
    }
    if (
      ((No.current = Eo),
      (t = vt !== null && vt.next !== null),
      (Er = 0),
      (kt = vt = ct = null),
      (Mo = !1),
      t)
    )
      throw Error(d(300));
    return e;
  }
  function Qi() {
    var e = _l !== 0;
    return ((_l = 0), e);
  }
  function Ln() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null,
    };
    return (kt === null ? (ct.memoizedState = kt = e) : (kt = kt.next = e), kt);
  }
  function pn() {
    if (vt === null) {
      var e = ct.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = vt.next;
    var t = kt === null ? ct.memoizedState : kt.next;
    if (t !== null) ((kt = t), (vt = e));
    else {
      if (e === null) throw Error(d(310));
      ((vt = e),
        (e = {
          memoizedState: vt.memoizedState,
          baseState: vt.baseState,
          baseQueue: vt.baseQueue,
          queue: vt.queue,
          next: null,
        }),
        kt === null ? (ct.memoizedState = kt = e) : (kt = kt.next = e));
    }
    return kt;
  }
  function Il(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Ki(e) {
    var t = pn(),
      n = t.queue;
    if (n === null) throw Error(d(311));
    n.lastRenderedReducer = e;
    var r = vt,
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
        k = o;
      do {
        var b = k.lane;
        if ((Er & b) === b)
          (p !== null &&
            (p = p.next =
              {
                lane: 0,
                action: k.action,
                hasEagerState: k.hasEagerState,
                eagerState: k.eagerState,
                next: null,
              }),
            (r = k.hasEagerState ? k.eagerState : e(r, k.action)));
        else {
          var P = {
            lane: b,
            action: k.action,
            hasEagerState: k.hasEagerState,
            eagerState: k.eagerState,
            next: null,
          };
          (p === null ? ((f = p = P), (i = r)) : (p = p.next = P),
            (ct.lanes |= b),
            (br |= b));
        }
        k = k.next;
      } while (k !== null && k !== o);
      (p === null ? (i = r) : (p.next = f),
        Sn(r, t.memoizedState) || (Qt = !0),
        (t.memoizedState = r),
        (t.baseState = i),
        (t.baseQueue = p),
        (n.lastRenderedState = r));
    }
    if (((e = n.interleaved), e !== null)) {
      l = e;
      do ((o = l.lane), (ct.lanes |= o), (br |= o), (l = l.next));
      while (l !== e);
    } else l === null && (n.lanes = 0);
    return [t.memoizedState, n.dispatch];
  }
  function Gi(e) {
    var t = pn(),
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
      (Sn(o, t.memoizedState) || (Qt = !0),
        (t.memoizedState = o),
        t.baseQueue === null && (t.baseState = o),
        (n.lastRenderedState = o));
    }
    return [o, r];
  }
  function Ha() {}
  function Ua(e, t) {
    var n = ct,
      r = pn(),
      l = t(),
      o = !Sn(r.memoizedState, l);
    if (
      (o && ((r.memoizedState = l), (Qt = !0)),
      (r = r.queue),
      Zi(Xa.bind(null, n, r, e), [e]),
      r.getSnapshot !== t || o || (kt !== null && kt.memoizedState.tag & 1))
    ) {
      if (
        ((n.flags |= 2048),
        Ll(9, Ba.bind(null, n, r, l, t), void 0, null),
        St === null)
      )
        throw Error(d(349));
      (Er & 30) !== 0 || Va(n, t, l);
    }
    return l;
  }
  function Va(e, t, n) {
    ((e.flags |= 16384),
      (e = { getSnapshot: t, value: n }),
      (t = ct.updateQueue),
      t === null
        ? ((t = { lastEffect: null, stores: null }),
          (ct.updateQueue = t),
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
      return !Sn(e, n);
    } catch {
      return !0;
    }
  }
  function Qa(e) {
    var t = Un(e, 1);
    t !== null && En(t, e, 1, -1);
  }
  function Ka(e) {
    var t = Ln();
    return (
      typeof e == "function" && (e = e()),
      (t.memoizedState = t.baseState = e),
      (e = {
        pending: null,
        interleaved: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Il,
        lastRenderedState: e,
      }),
      (t.queue = e),
      (e = e.dispatch = Rd.bind(null, ct, e)),
      [t.memoizedState, e]
    );
  }
  function Ll(e, t, n, r) {
    return (
      (e = { tag: e, create: t, destroy: n, deps: r, next: null }),
      (t = ct.updateQueue),
      t === null
        ? ((t = { lastEffect: null, stores: null }),
          (ct.updateQueue = t),
          (t.lastEffect = e.next = e))
        : ((n = t.lastEffect),
          n === null
            ? (t.lastEffect = e.next = e)
            : ((r = n.next), (n.next = e), (e.next = r), (t.lastEffect = e))),
      e
    );
  }
  function Ga() {
    return pn().memoizedState;
  }
  function Co(e, t, n, r) {
    var l = Ln();
    ((ct.flags |= e),
      (l.memoizedState = Ll(1 | t, n, void 0, r === void 0 ? null : r)));
  }
  function jo(e, t, n, r) {
    var l = pn();
    r = r === void 0 ? null : r;
    var o = void 0;
    if (vt !== null) {
      var i = vt.memoizedState;
      if (((o = i.destroy), r !== null && Xi(r, i.deps))) {
        l.memoizedState = Ll(t, n, o, r);
        return;
      }
    }
    ((ct.flags |= e), (l.memoizedState = Ll(1 | t, n, o, r)));
  }
  function Za(e, t) {
    return Co(8390656, 8, e, t);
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
    var n = pn();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Xi(t, r[1])
      ? r[0]
      : ((n.memoizedState = [e, t]), e);
  }
  function ru(e, t) {
    var n = pn();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Xi(t, r[1])
      ? r[0]
      : ((e = e()), (n.memoizedState = [e, t]), e);
  }
  function lu(e, t, n) {
    return (Er & 21) === 0
      ? (e.baseState && ((e.baseState = !1), (Qt = !0)), (e.memoizedState = n))
      : (Sn(n, t) ||
          ((n = He()), (ct.lanes |= n), (br |= n), (e.baseState = !0)),
        t);
  }
  function Pd(e, t) {
    var n = ke;
    ((ke = n !== 0 && 4 > n ? n : 4), e(!0));
    var r = Bi.transition;
    Bi.transition = {};
    try {
      (e(!1), t());
    } finally {
      ((ke = n), (Bi.transition = r));
    }
  }
  function ou() {
    return pn().memoizedState;
  }
  function zd(e, t, n) {
    var r = pr(e);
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
      var l = Ut();
      (En(n, e, r, l), au(n, t, r));
    }
  }
  function Rd(e, t, n) {
    var r = pr(e),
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
          if (((l.hasEagerState = !0), (l.eagerState = f), Sn(f, i))) {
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
        n !== null && ((l = Ut()), En(n, e, r, l), au(n, t, r)));
    }
  }
  function iu(e) {
    var t = e.alternate;
    return e === ct || (t !== null && t === ct);
  }
  function su(e, t) {
    Rl = Mo = !0;
    var n = e.pending;
    (n === null ? (t.next = t) : ((t.next = n.next), (n.next = t)),
      (e.pending = t));
  }
  function au(e, t, n) {
    if ((n & 4194240) !== 0) {
      var r = t.lanes;
      ((r &= e.pendingLanes), (n |= r), (t.lanes = n), Qe(e, n));
    }
  }
  var Eo = {
      readContext: fn,
      useCallback: Lt,
      useContext: Lt,
      useEffect: Lt,
      useImperativeHandle: Lt,
      useInsertionEffect: Lt,
      useLayoutEffect: Lt,
      useMemo: Lt,
      useReducer: Lt,
      useRef: Lt,
      useState: Lt,
      useDebugValue: Lt,
      useDeferredValue: Lt,
      useTransition: Lt,
      useMutableSource: Lt,
      useSyncExternalStore: Lt,
      useId: Lt,
      unstable_isNewReconciler: !1,
    },
    _d = {
      readContext: fn,
      useCallback: function (e, t) {
        return ((Ln().memoizedState = [e, t === void 0 ? null : t]), e);
      },
      useContext: fn,
      useEffect: Za,
      useImperativeHandle: function (e, t, n) {
        return (
          (n = n != null ? n.concat([e]) : null),
          Co(4194308, 4, eu.bind(null, t, e), n)
        );
      },
      useLayoutEffect: function (e, t) {
        return Co(4194308, 4, e, t);
      },
      useInsertionEffect: function (e, t) {
        return Co(4, 2, e, t);
      },
      useMemo: function (e, t) {
        var n = Ln();
        return (
          (t = t === void 0 ? null : t),
          (e = e()),
          (n.memoizedState = [e, t]),
          e
        );
      },
      useReducer: function (e, t, n) {
        var r = Ln();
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
          (e = e.dispatch = zd.bind(null, ct, e)),
          [r.memoizedState, e]
        );
      },
      useRef: function (e) {
        var t = Ln();
        return ((e = { current: e }), (t.memoizedState = e));
      },
      useState: Ka,
      useDebugValue: qi,
      useDeferredValue: function (e) {
        return (Ln().memoizedState = e);
      },
      useTransition: function () {
        var e = Ka(!1),
          t = e[0];
        return ((e = Pd.bind(null, e[1])), (Ln().memoizedState = e), [t, e]);
      },
      useMutableSource: function () {},
      useSyncExternalStore: function (e, t, n) {
        var r = ct,
          l = Ln();
        if (ot) {
          if (n === void 0) throw Error(d(407));
          n = n();
        } else {
          if (((n = t()), St === null)) throw Error(d(349));
          (Er & 30) !== 0 || Va(r, t, n);
        }
        l.memoizedState = n;
        var o = { value: n, getSnapshot: t };
        return (
          (l.queue = o),
          Za(Xa.bind(null, r, o, e), [e]),
          (r.flags |= 2048),
          Ll(9, Ba.bind(null, r, o, n, t), void 0, null),
          n
        );
      },
      useId: function () {
        var e = Ln(),
          t = St.identifierPrefix;
        if (ot) {
          var n = Hn,
            r = Wn;
          ((n = (r & ~(1 << (32 - ze(r) - 1))).toString(32) + n),
            (t = ":" + t + "R" + n),
            (n = _l++),
            0 < n && (t += "H" + n.toString(32)),
            (t += ":"));
        } else ((n = Td++), (t = ":" + t + "r" + n.toString(32) + ":"));
        return (e.memoizedState = t);
      },
      unstable_isNewReconciler: !1,
    },
    Id = {
      readContext: fn,
      useCallback: nu,
      useContext: fn,
      useEffect: Zi,
      useImperativeHandle: tu,
      useInsertionEffect: qa,
      useLayoutEffect: Ja,
      useMemo: ru,
      useReducer: Ki,
      useRef: Ga,
      useState: function () {
        return Ki(Il);
      },
      useDebugValue: qi,
      useDeferredValue: function (e) {
        var t = pn();
        return lu(t, vt.memoizedState, e);
      },
      useTransition: function () {
        var e = Ki(Il)[0],
          t = pn().memoizedState;
        return [e, t];
      },
      useMutableSource: Ha,
      useSyncExternalStore: Ua,
      useId: ou,
      unstable_isNewReconciler: !1,
    },
    Ld = {
      readContext: fn,
      useCallback: nu,
      useContext: fn,
      useEffect: Zi,
      useImperativeHandle: tu,
      useInsertionEffect: qa,
      useLayoutEffect: Ja,
      useMemo: ru,
      useReducer: Gi,
      useRef: Ga,
      useState: function () {
        return Gi(Il);
      },
      useDebugValue: qi,
      useDeferredValue: function (e) {
        var t = pn();
        return vt === null ? (t.memoizedState = e) : lu(t, vt.memoizedState, e);
      },
      useTransition: function () {
        var e = Gi(Il)[0],
          t = pn().memoizedState;
        return [e, t];
      },
      useMutableSource: Ha,
      useSyncExternalStore: Ua,
      useId: ou,
      unstable_isNewReconciler: !1,
    };
  function Mn(e, t) {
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
      return (e = e._reactInternals) ? An(e) === e : !1;
    },
    enqueueSetState: function (e, t, n) {
      e = e._reactInternals;
      var r = Ut(),
        l = pr(e),
        o = Vn(r, l);
      ((o.payload = t),
        n != null && (o.callback = n),
        (t = ur(e, o, l)),
        t !== null && (En(t, e, l, r), wo(t, e, l)));
    },
    enqueueReplaceState: function (e, t, n) {
      e = e._reactInternals;
      var r = Ut(),
        l = pr(e),
        o = Vn(r, l);
      ((o.tag = 1),
        (o.payload = t),
        n != null && (o.callback = n),
        (t = ur(e, o, l)),
        t !== null && (En(t, e, l, r), wo(t, e, l)));
    },
    enqueueForceUpdate: function (e, t) {
      e = e._reactInternals;
      var n = Ut(),
        r = pr(e),
        l = Vn(n, r);
      ((l.tag = 2),
        t != null && (l.callback = t),
        (t = ur(e, l, r)),
        t !== null && (En(t, e, r, n), wo(t, e, r)));
    },
  };
  function uu(e, t, n, r, l, o, i) {
    return (
      (e = e.stateNode),
      typeof e.shouldComponentUpdate == "function"
        ? e.shouldComponentUpdate(r, o, i)
        : t.prototype && t.prototype.isPureReactComponent
          ? !kl(n, r) || !kl(l, o)
          : !0
    );
  }
  function cu(e, t, n) {
    var r = !1,
      l = ir,
      o = t.contextType;
    return (
      typeof o == "object" && o !== null
        ? (o = fn(o))
        : ((l = Yt(t) ? Sr : It.current),
          (r = t.contextTypes),
          (o = (r = r != null) ? Xr(e, l) : ir)),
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
      ? (l.context = fn(o))
      : ((o = Yt(t) ? Sr : It.current), (l.context = Xr(e, o))),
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
  function el(e, t) {
    try {
      var n = "",
        r = t;
      do ((n += pe(r)), (r = r.return));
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
    ((n = Vn(-1, n)), (n.tag = 3), (n.payload = { element: null }));
    var r = t.value;
    return (
      (n.callback = function () {
        (Lo || ((Lo = !0), (vs = r)), ns(e, t));
      }),
      n
    );
  }
  function pu(e, t, n) {
    ((n = Vn(-1, n)), (n.tag = 3));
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
              (dr === null ? (dr = new Set([this])) : dr.add(this)));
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
                : ((t = Vn(-1, 1)), (t.tag = 2), ur(n, t, 1))),
            (n.lanes |= 1)),
        e)
      : ((e.flags |= 65536), (e.lanes = l), e);
  }
  var Fd = J.ReactCurrentOwner,
    Qt = !1;
  function Ht(e, t, n, r) {
    t.child = e === null ? Da(t, null, n, r) : Gr(t, e.child, n, r);
  }
  function vu(e, t, n, r, l) {
    n = n.render;
    var o = t.ref;
    return (
      qr(t, l),
      (r = Yi(e, t, n, r, o, l)),
      (n = Qi()),
      e !== null && !Qt
        ? ((t.updateQueue = e.updateQueue),
          (t.flags &= -2053),
          (e.lanes &= ~l),
          Bn(e, t, l))
        : (ot && n && Pi(t), (t.flags |= 1), Ht(e, t, r, l), t.child)
    );
  }
  function yu(e, t, n, r, l) {
    if (e === null) {
      var o = n.type;
      return typeof o == "function" &&
        !Ms(o) &&
        o.defaultProps === void 0 &&
        n.compare === null &&
        n.defaultProps === void 0
        ? ((t.tag = 15), (t.type = o), xu(e, t, o, r, l))
        : ((e = Wo(n.type, null, r, t, t.mode, l)),
          (e.ref = t.ref),
          (e.return = t),
          (t.child = e));
    }
    if (((o = e.child), (e.lanes & l) === 0)) {
      var i = o.memoizedProps;
      if (
        ((n = n.compare), (n = n !== null ? n : kl), n(i, r) && e.ref === t.ref)
      )
        return Bn(e, t, l);
    }
    return (
      (t.flags |= 1),
      (e = hr(o, r)),
      (e.ref = t.ref),
      (e.return = t),
      (t.child = e)
    );
  }
  function xu(e, t, n, r, l) {
    if (e !== null) {
      var o = e.memoizedProps;
      if (kl(o, r) && e.ref === t.ref)
        if (((Qt = !1), (t.pendingProps = r = o), (e.lanes & l) !== 0))
          (e.flags & 131072) !== 0 && (Qt = !0);
        else return ((t.lanes = e.lanes), Bn(e, t, l));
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
          Ze(nl, ln),
          (ln |= n));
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
            Ze(nl, ln),
            (ln |= e),
            null
          );
        ((t.memoizedState = {
          baseLanes: 0,
          cachePool: null,
          transitions: null,
        }),
          (r = o !== null ? o.baseLanes : n),
          Ze(nl, ln),
          (ln |= r));
      }
    else
      (o !== null ? ((r = o.baseLanes | n), (t.memoizedState = null)) : (r = n),
        Ze(nl, ln),
        (ln |= r));
    return (Ht(e, t, l, n), t.child);
  }
  function ku(e, t) {
    var n = t.ref;
    ((e === null && n !== null) || (e !== null && e.ref !== n)) &&
      ((t.flags |= 512), (t.flags |= 2097152));
  }
  function rs(e, t, n, r, l) {
    var o = Yt(n) ? Sr : It.current;
    return (
      (o = Xr(t, o)),
      qr(t, l),
      (n = Yi(e, t, n, r, o, l)),
      (r = Qi()),
      e !== null && !Qt
        ? ((t.updateQueue = e.updateQueue),
          (t.flags &= -2053),
          (e.lanes &= ~l),
          Bn(e, t, l))
        : (ot && r && Pi(t), (t.flags |= 1), Ht(e, t, n, l), t.child)
    );
  }
  function Su(e, t, n, r, l) {
    if (Yt(n)) {
      var o = !0;
      fo(t);
    } else o = !1;
    if ((qr(t, l), t.stateNode === null))
      (Po(e, t), cu(t, n, r), es(t, n, r, l), (r = !0));
    else if (e === null) {
      var i = t.stateNode,
        f = t.memoizedProps;
      i.props = f;
      var p = i.context,
        k = n.contextType;
      typeof k == "object" && k !== null
        ? (k = fn(k))
        : ((k = Yt(n) ? Sr : It.current), (k = Xr(t, k)));
      var b = n.getDerivedStateFromProps,
        P =
          typeof b == "function" ||
          typeof i.getSnapshotBeforeUpdate == "function";
      (P ||
        (typeof i.UNSAFE_componentWillReceiveProps != "function" &&
          typeof i.componentWillReceiveProps != "function") ||
        ((f !== r || p !== k) && du(t, i, r, k)),
        (ar = !1));
      var E = t.memoizedState;
      ((i.state = E),
        ko(t, r, i, l),
        (p = t.memoizedState),
        f !== r || E !== p || Xt.current || ar
          ? (typeof b == "function" && (Ji(t, n, b, r), (p = t.memoizedState)),
            (f = ar || uu(t, n, f, r, E, p, k))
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
            (i.context = k),
            (r = f))
          : (typeof i.componentDidMount == "function" && (t.flags |= 4194308),
            (r = !1)));
    } else {
      ((i = t.stateNode),
        Aa(e, t),
        (f = t.memoizedProps),
        (k = t.type === t.elementType ? f : Mn(t.type, f)),
        (i.props = k),
        (P = t.pendingProps),
        (E = i.context),
        (p = n.contextType),
        typeof p == "object" && p !== null
          ? (p = fn(p))
          : ((p = Yt(n) ? Sr : It.current), (p = Xr(t, p))));
      var U = n.getDerivedStateFromProps;
      ((b =
        typeof U == "function" ||
        typeof i.getSnapshotBeforeUpdate == "function") ||
        (typeof i.UNSAFE_componentWillReceiveProps != "function" &&
          typeof i.componentWillReceiveProps != "function") ||
        ((f !== P || E !== p) && du(t, i, r, p)),
        (ar = !1),
        (E = t.memoizedState),
        (i.state = E),
        ko(t, r, i, l));
      var G = t.memoizedState;
      f !== P || E !== G || Xt.current || ar
        ? (typeof U == "function" && (Ji(t, n, U, r), (G = t.memoizedState)),
          (k = ar || uu(t, n, k, r, E, G, p) || !1)
            ? (b ||
                (typeof i.UNSAFE_componentWillUpdate != "function" &&
                  typeof i.componentWillUpdate != "function") ||
                (typeof i.componentWillUpdate == "function" &&
                  i.componentWillUpdate(r, G, p),
                typeof i.UNSAFE_componentWillUpdate == "function" &&
                  i.UNSAFE_componentWillUpdate(r, G, p)),
              typeof i.componentDidUpdate == "function" && (t.flags |= 4),
              typeof i.getSnapshotBeforeUpdate == "function" &&
                (t.flags |= 1024))
            : (typeof i.componentDidUpdate != "function" ||
                (f === e.memoizedProps && E === e.memoizedState) ||
                (t.flags |= 4),
              typeof i.getSnapshotBeforeUpdate != "function" ||
                (f === e.memoizedProps && E === e.memoizedState) ||
                (t.flags |= 1024),
              (t.memoizedProps = r),
              (t.memoizedState = G)),
          (i.props = r),
          (i.state = G),
          (i.context = p),
          (r = k))
        : (typeof i.componentDidUpdate != "function" ||
            (f === e.memoizedProps && E === e.memoizedState) ||
            (t.flags |= 4),
          typeof i.getSnapshotBeforeUpdate != "function" ||
            (f === e.memoizedProps && E === e.memoizedState) ||
            (t.flags |= 1024),
          (r = !1));
    }
    return ls(e, t, n, r, o, l);
  }
  function ls(e, t, n, r, l, o) {
    ku(e, t);
    var i = (t.flags & 128) !== 0;
    if (!r && !i) return (l && Ea(t, n, !1), Bn(e, t, o));
    ((r = t.stateNode), (Fd.current = t));
    var f =
      i && typeof n.getDerivedStateFromError != "function" ? null : r.render();
    return (
      (t.flags |= 1),
      e !== null && i
        ? ((t.child = Gr(t, e.child, null, o)), (t.child = Gr(t, null, f, o)))
        : Ht(e, t, f, o),
      (t.memoizedState = r.state),
      l && Ea(t, n, !0),
      t.child
    );
  }
  function Nu(e) {
    var t = e.stateNode;
    (t.pendingContext
      ? Ca(e, t.pendingContext, t.pendingContext !== t.context)
      : t.context && Ca(e, t.context, !1),
      Wi(e, t.containerInfo));
  }
  function Mu(e, t, n, r, l) {
    return (Kr(), Ii(l), (t.flags |= 256), Ht(e, t, n, r), t.child);
  }
  var os = { dehydrated: null, treeContext: null, retryLane: 0 };
  function is(e) {
    return { baseLanes: e, cachePool: null, transitions: null };
  }
  function Cu(e, t, n) {
    var r = t.pendingProps,
      l = ut.current,
      o = !1,
      i = (t.flags & 128) !== 0,
      f;
    if (
      ((f = i) ||
        (f = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0),
      f
        ? ((o = !0), (t.flags &= -129))
        : (e === null || e.memoizedState !== null) && (l |= 1),
      Ze(ut, l & 1),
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
                  : (o = Ho(i, r, 0, null)),
                (e = Rr(e, r, n, null)),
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
          : ((r = hr(l, p)), (r.subtreeFlags = l.subtreeFlags & 14680064)),
        f !== null ? (o = hr(f, o)) : ((o = Rr(o, i, n, null)), (o.flags |= 2)),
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
      (r = hr(o, { mode: "visible", children: r.children })),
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
      (t = Ho({ mode: "visible", children: t }, e.mode, 0, null)),
      (t.return = e),
      (e.child = t)
    );
  }
  function To(e, t, n, r) {
    return (
      r !== null && Ii(r),
      Gr(t, e.child, null, n),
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
            (r = Ho({ mode: "visible", children: r.children }, l, 0, null)),
            (o = Rr(o, l, i, null)),
            (o.flags |= 2),
            (r.return = t),
            (o.return = t),
            (r.sibling = o),
            (t.child = r),
            (t.mode & 1) !== 0 && Gr(t, e.child, null, i),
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
    if (((f = (i & e.childLanes) !== 0), Qt || f)) {
      if (((r = St), r !== null)) {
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
            ((o.retryLane = l), Un(e, l), En(r, e, l, -1)));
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
        (rn = lr(l.nextSibling)),
        (nn = t),
        (ot = !0),
        (Nn = null),
        e !== null &&
          ((cn[dn++] = Wn),
          (cn[dn++] = Hn),
          (cn[dn++] = Nr),
          (Wn = e.id),
          (Hn = e.overflow),
          (Nr = t)),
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
    if ((Ht(e, t, r.children, n), (r = ut.current), (r & 2) !== 0))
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
    if ((Ze(ut, r), (t.mode & 1) === 0)) t.memoizedState = null;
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
  function Bn(e, t, n) {
    if (
      (e !== null && (t.dependencies = e.dependencies),
      (br |= t.lanes),
      (n & t.childLanes) === 0)
    )
      return null;
    if (e !== null && t.child !== e.child) throw Error(d(153));
    if (t.child !== null) {
      for (
        e = t.child, n = hr(e, e.pendingProps), t.child = n, n.return = t;
        e.sibling !== null;
      )
        ((e = e.sibling),
          (n = n.sibling = hr(e, e.pendingProps)),
          (n.return = t));
      n.sibling = null;
    }
    return t.child;
  }
  function Od(e, t, n) {
    switch (t.tag) {
      case 3:
        (Nu(t), Kr());
        break;
      case 5:
        Wa(t);
        break;
      case 1:
        Yt(t.type) && fo(t);
        break;
      case 4:
        Wi(t, t.stateNode.containerInfo);
        break;
      case 10:
        var r = t.type._context,
          l = t.memoizedProps.value;
        (Ze(yo, r._currentValue), (r._currentValue = l));
        break;
      case 13:
        if (((r = t.memoizedState), r !== null))
          return r.dehydrated !== null
            ? (Ze(ut, ut.current & 1), (t.flags |= 128), null)
            : (n & t.child.childLanes) !== 0
              ? Cu(e, t, n)
              : (Ze(ut, ut.current & 1),
                (e = Bn(e, t, n)),
                e !== null ? e.sibling : null);
        Ze(ut, ut.current & 1);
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
          Ze(ut, ut.current),
          r)
        )
          break;
        return null;
      case 22:
      case 23:
        return ((t.lanes = 0), wu(e, t, n));
    }
    return Bn(e, t, n);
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
        ((e = t.stateNode), jr(In.current));
        var o = null;
        switch (n) {
          case "input":
            ((l = Xe(e, l)), (r = Xe(e, r)), (o = []));
            break;
          case "select":
            ((l = L({}, l, { value: void 0 })),
              (r = L({}, r, { value: void 0 })),
              (o = []));
            break;
          case "textarea":
            ((l = vn(e, l)), (r = vn(e, r)), (o = []));
            break;
          default:
            typeof l.onClick != "function" &&
              typeof r.onClick == "function" &&
              (e.onclick = ao);
        }
        Rt(n, r);
        var i;
        n = null;
        for (k in l)
          if (!r.hasOwnProperty(k) && l.hasOwnProperty(k) && l[k] != null)
            if (k === "style") {
              var f = l[k];
              for (i in f) f.hasOwnProperty(i) && (n || (n = {}), (n[i] = ""));
            } else
              k !== "dangerouslySetInnerHTML" &&
                k !== "children" &&
                k !== "suppressContentEditableWarning" &&
                k !== "suppressHydrationWarning" &&
                k !== "autoFocus" &&
                (v.hasOwnProperty(k)
                  ? o || (o = [])
                  : (o = o || []).push(k, null));
        for (k in r) {
          var p = r[k];
          if (
            ((f = l != null ? l[k] : void 0),
            r.hasOwnProperty(k) && p !== f && (p != null || f != null))
          )
            if (k === "style")
              if (f) {
                for (i in f)
                  !f.hasOwnProperty(i) ||
                    (p && p.hasOwnProperty(i)) ||
                    (n || (n = {}), (n[i] = ""));
                for (i in p)
                  p.hasOwnProperty(i) &&
                    f[i] !== p[i] &&
                    (n || (n = {}), (n[i] = p[i]));
              } else (n || (o || (o = []), o.push(k, n)), (n = p));
            else
              k === "dangerouslySetInnerHTML"
                ? ((p = p ? p.__html : void 0),
                  (f = f ? f.__html : void 0),
                  p != null && f !== p && (o = o || []).push(k, p))
                : k === "children"
                  ? (typeof p != "string" && typeof p != "number") ||
                    (o = o || []).push(k, "" + p)
                  : k !== "suppressContentEditableWarning" &&
                    k !== "suppressHydrationWarning" &&
                    (v.hasOwnProperty(k)
                      ? (p != null && k === "onScroll" && et("scroll", e),
                        o || f === p || (o = []))
                      : (o = o || []).push(k, p));
        }
        n && (o = o || []).push("style", n);
        var k = o;
        (t.updateQueue = k) && (t.flags |= 4);
      }
    }),
    (Pu = function (e, t, n, r) {
      n !== r && (t.flags |= 4);
    }));
  function Dl(e, t) {
    if (!ot)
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
  function Dt(e) {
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
        return (Dt(t), null);
      case 1:
        return (Yt(t.type) && co(), Dt(t), null);
      case 3:
        return (
          (r = t.stateNode),
          Jr(),
          tt(Xt),
          tt(It),
          Vi(),
          r.pendingContext &&
            ((r.context = r.pendingContext), (r.pendingContext = null)),
          (e === null || e.child === null) &&
            (go(t)
              ? (t.flags |= 4)
              : e === null ||
                (e.memoizedState.isDehydrated && (t.flags & 256) === 0) ||
                ((t.flags |= 1024), Nn !== null && (ws(Nn), (Nn = null)))),
          us(e, t),
          Dt(t),
          null
        );
      case 5:
        Hi(t);
        var l = jr(zl.current);
        if (((n = t.type), e !== null && t.stateNode != null))
          (Tu(e, t, n, r, l),
            e.ref !== t.ref && ((t.flags |= 512), (t.flags |= 2097152)));
        else {
          if (!r) {
            if (t.stateNode === null) throw Error(d(166));
            return (Dt(t), null);
          }
          if (((e = jr(In.current)), go(t))) {
            ((r = t.stateNode), (n = t.type));
            var o = t.memoizedProps;
            switch (((r[_n] = t), (r[jl] = o), (e = (t.mode & 1) !== 0), n)) {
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
                for (l = 0; l < Nl.length; l++) et(Nl[l], r);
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
                (Mt(r, o), et("invalid", r));
                break;
              case "select":
                ((r._wrapperState = { wasMultiple: !!o.multiple }),
                  et("invalid", r));
                break;
              case "textarea":
                (bn(r, o), et("invalid", r));
            }
            (Rt(n, o), (l = null));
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
                (st(r), on(r, o, !0));
                break;
              case "textarea":
                (st(r), Pn(r));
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
              e === "http://www.w3.org/1999/xhtml" && (e = vr(n)),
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
              (e[_n] = t),
              (e[jl] = r),
              bu(e, t, !1, !1),
              (t.stateNode = e));
            e: {
              switch (((i = Ke(n, r)), n)) {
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
                  for (l = 0; l < Nl.length; l++) et(Nl[l], e);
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
                  (Mt(e, r), (l = Xe(e, r)), et("invalid", e));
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
                  (bn(e, r), (l = vn(e, r)), et("invalid", e));
                  break;
                default:
                  l = r;
              }
              (Rt(n, l), (f = l));
              for (o in f)
                if (f.hasOwnProperty(o)) {
                  var p = f[o];
                  o === "style"
                    ? sl(e, p)
                    : o === "dangerouslySetInnerHTML"
                      ? ((p = p ? p.__html : void 0), p != null && yr(e, p))
                      : o === "children"
                        ? typeof p == "string"
                          ? (n !== "textarea" || p !== "") && Fn(e, p)
                          : typeof p == "number" && Fn(e, "" + p)
                        : o !== "suppressContentEditableWarning" &&
                          o !== "suppressHydrationWarning" &&
                          o !== "autoFocus" &&
                          (v.hasOwnProperty(o)
                            ? p != null && o === "onScroll" && et("scroll", e)
                            : p != null && we(e, o, p, i));
                }
              switch (n) {
                case "input":
                  (st(e), on(e, r, !1));
                  break;
                case "textarea":
                  (st(e), Pn(e));
                  break;
                case "option":
                  r.value != null && e.setAttribute("value", "" + Fe(r.value));
                  break;
                case "select":
                  ((e.multiple = !!r.multiple),
                    (o = r.value),
                    o != null
                      ? zt(e, !!r.multiple, o, !1)
                      : r.defaultValue != null &&
                        zt(e, !!r.multiple, r.defaultValue, !0));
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
        return (Dt(t), null);
      case 6:
        if (e && t.stateNode != null) Pu(e, t, e.memoizedProps, r);
        else {
          if (typeof r != "string" && t.stateNode === null) throw Error(d(166));
          if (((n = jr(zl.current)), jr(In.current), go(t))) {
            if (
              ((r = t.stateNode),
              (n = t.memoizedProps),
              (r[_n] = t),
              (o = r.nodeValue !== n) && ((e = nn), e !== null))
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
              (r[_n] = t),
              (t.stateNode = r));
        }
        return (Dt(t), null);
      case 13:
        if (
          (tt(ut),
          (r = t.memoizedState),
          e === null ||
            (e.memoizedState !== null && e.memoizedState.dehydrated !== null))
        ) {
          if (ot && rn !== null && (t.mode & 1) !== 0 && (t.flags & 128) === 0)
            (_a(), Kr(), (t.flags |= 98560), (o = !1));
          else if (((o = go(t)), r !== null && r.dehydrated !== null)) {
            if (e === null) {
              if (!o) throw Error(d(318));
              if (
                ((o = t.memoizedState),
                (o = o !== null ? o.dehydrated : null),
                !o)
              )
                throw Error(d(317));
              o[_n] = t;
            } else
              (Kr(),
                (t.flags & 128) === 0 && (t.memoizedState = null),
                (t.flags |= 4));
            (Dt(t), (o = !1));
          } else (Nn !== null && (ws(Nn), (Nn = null)), (o = !0));
          if (!o) return t.flags & 65536 ? t : null;
        }
        return (t.flags & 128) !== 0
          ? ((t.lanes = n), t)
          : ((r = r !== null),
            r !== (e !== null && e.memoizedState !== null) &&
              r &&
              ((t.child.flags |= 8192),
              (t.mode & 1) !== 0 &&
                (e === null || (ut.current & 1) !== 0
                  ? yt === 0 && (yt = 3)
                  : Ns())),
            t.updateQueue !== null && (t.flags |= 4),
            Dt(t),
            null);
      case 4:
        return (
          Jr(),
          us(e, t),
          e === null && Ml(t.stateNode.containerInfo),
          Dt(t),
          null
        );
      case 10:
        return (Fi(t.type._context), Dt(t), null);
      case 17:
        return (Yt(t.type) && co(), Dt(t), null);
      case 19:
        if ((tt(ut), (o = t.memoizedState), o === null)) return (Dt(t), null);
        if (((r = (t.flags & 128) !== 0), (i = o.rendering), i === null))
          if (r) Dl(o, !1);
          else {
            if (yt !== 0 || (e !== null && (e.flags & 128) !== 0))
              for (e = t.child; e !== null;) {
                if (((i = So(e)), i !== null)) {
                  for (
                    t.flags |= 128,
                      Dl(o, !1),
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
                  return (Ze(ut, (ut.current & 1) | 2), t.child);
                }
                e = e.sibling;
              }
            o.tail !== null &&
              nt() > rl &&
              ((t.flags |= 128), (r = !0), Dl(o, !1), (t.lanes = 4194304));
          }
        else {
          if (!r)
            if (((e = So(i)), e !== null)) {
              if (
                ((t.flags |= 128),
                (r = !0),
                (n = e.updateQueue),
                n !== null && ((t.updateQueue = n), (t.flags |= 4)),
                Dl(o, !0),
                o.tail === null &&
                  o.tailMode === "hidden" &&
                  !i.alternate &&
                  !ot)
              )
                return (Dt(t), null);
            } else
              2 * nt() - o.renderingStartTime > rl &&
                n !== 1073741824 &&
                ((t.flags |= 128), (r = !0), Dl(o, !1), (t.lanes = 4194304));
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
            (o.renderingStartTime = nt()),
            (t.sibling = null),
            (n = ut.current),
            Ze(ut, r ? (n & 1) | 2 : n & 1),
            t)
          : (Dt(t), null);
      case 22:
      case 23:
        return (
          Ss(),
          (r = t.memoizedState !== null),
          e !== null && (e.memoizedState !== null) !== r && (t.flags |= 8192),
          r && (t.mode & 1) !== 0
            ? (ln & 1073741824) !== 0 &&
              (Dt(t), t.subtreeFlags & 6 && (t.flags |= 8192))
            : Dt(t),
          null
        );
      case 24:
        return null;
      case 25:
        return null;
    }
    throw Error(d(156, t.tag));
  }
  function Wd(e, t) {
    switch ((zi(t), t.tag)) {
      case 1:
        return (
          Yt(t.type) && co(),
          (e = t.flags),
          e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
        );
      case 3:
        return (
          Jr(),
          tt(Xt),
          tt(It),
          Vi(),
          (e = t.flags),
          (e & 65536) !== 0 && (e & 128) === 0
            ? ((t.flags = (e & -65537) | 128), t)
            : null
        );
      case 5:
        return (Hi(t), null);
      case 13:
        if (
          (tt(ut), (e = t.memoizedState), e !== null && e.dehydrated !== null)
        ) {
          if (t.alternate === null) throw Error(d(340));
          Kr();
        }
        return (
          (e = t.flags),
          e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
        );
      case 19:
        return (tt(ut), null);
      case 4:
        return (Jr(), null);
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
    Ft = !1,
    Hd = typeof WeakSet == "function" ? WeakSet : Set,
    Q = null;
  function tl(e, t) {
    var n = e.ref;
    if (n !== null)
      if (typeof n == "function")
        try {
          n(null);
        } catch (r) {
          ft(e, t, r);
        }
      else n.current = null;
  }
  function cs(e, t, n) {
    try {
      n();
    } catch (r) {
      ft(e, t, r);
    }
  }
  var zu = !1;
  function Ud(e, t) {
    if (((Si = wr), (e = ua()), mi(e))) {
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
              k = 0,
              b = 0,
              P = e,
              E = null;
            t: for (;;) {
              for (
                var U;
                P !== n || (l !== 0 && P.nodeType !== 3) || (f = i + l),
                  P !== o || (r !== 0 && P.nodeType !== 3) || (p = i + r),
                  P.nodeType === 3 && (i += P.nodeValue.length),
                  (U = P.firstChild) !== null;
              )
                ((E = P), (P = U));
              for (;;) {
                if (P === e) break t;
                if (
                  (E === n && ++k === l && (f = i),
                  E === o && ++b === r && (p = i),
                  (U = P.nextSibling) !== null)
                )
                  break;
                ((P = E), (E = P.parentNode));
              }
              P = U;
            }
            n = f === -1 || p === -1 ? null : { start: f, end: p };
          } else n = null;
        }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (
      Ni = { focusedElem: e, selectionRange: n }, wr = !1, Q = t;
      Q !== null;
    )
      if (((t = Q), (e = t.child), (t.subtreeFlags & 1028) !== 0 && e !== null))
        ((e.return = t), (Q = e));
      else
        for (; Q !== null;) {
          t = Q;
          try {
            var G = t.alternate;
            if ((t.flags & 1024) !== 0)
              switch (t.tag) {
                case 0:
                case 11:
                case 15:
                  break;
                case 1:
                  if (G !== null) {
                    var q = G.memoizedProps,
                      mt = G.memoizedState,
                      x = t.stateNode,
                      m = x.getSnapshotBeforeUpdate(
                        t.elementType === t.type ? q : Mn(t.type, q),
                        mt,
                      );
                    x.__reactInternalSnapshotBeforeUpdate = m;
                  }
                  break;
                case 3:
                  var w = t.stateNode.containerInfo;
                  w.nodeType === 1
                    ? (w.textContent = "")
                    : w.nodeType === 9 &&
                      w.documentElement &&
                      w.removeChild(w.documentElement);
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
            ft(t, t.return, D);
          }
          if (((e = t.sibling), e !== null)) {
            ((e.return = t.return), (Q = e));
            break;
          }
          Q = t.return;
        }
    return ((G = zu), (zu = !1), G);
  }
  function Fl(e, t, n) {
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
          (delete t[_n],
          delete t[jl],
          delete t[Ei],
          delete t[Cd],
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
  var bt = null,
    Cn = !1;
  function cr(e, t, n) {
    for (n = n.child; n !== null;) (Lu(e, t, n), (n = n.sibling));
  }
  function Lu(e, t, n) {
    if (ge && typeof ge.onCommitFiberUnmount == "function")
      try {
        ge.onCommitFiberUnmount(Ne, n);
      } catch {}
    switch (n.tag) {
      case 5:
        Ft || tl(n, t);
      case 6:
        var r = bt,
          l = Cn;
        ((bt = null),
          cr(e, t, n),
          (bt = r),
          (Cn = l),
          bt !== null &&
            (Cn
              ? ((e = bt),
                (n = n.stateNode),
                e.nodeType === 8
                  ? e.parentNode.removeChild(n)
                  : e.removeChild(n))
              : bt.removeChild(n.stateNode)));
        break;
      case 18:
        bt !== null &&
          (Cn
            ? ((e = bt),
              (n = n.stateNode),
              e.nodeType === 8
                ? ji(e.parentNode, n)
                : e.nodeType === 1 && ji(e, n),
              Bt(e))
            : ji(bt, n.stateNode));
        break;
      case 4:
        ((r = bt),
          (l = Cn),
          (bt = n.stateNode.containerInfo),
          (Cn = !0),
          cr(e, t, n),
          (bt = r),
          (Cn = l));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        if (
          !Ft &&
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
        cr(e, t, n);
        break;
      case 1:
        if (
          !Ft &&
          (tl(n, t),
          (r = n.stateNode),
          typeof r.componentWillUnmount == "function")
        )
          try {
            ((r.props = n.memoizedProps),
              (r.state = n.memoizedState),
              r.componentWillUnmount());
          } catch (f) {
            ft(n, t, f);
          }
        cr(e, t, n);
        break;
      case 21:
        cr(e, t, n);
        break;
      case 22:
        n.mode & 1
          ? ((Ft = (r = Ft) || n.memoizedState !== null), cr(e, t, n), (Ft = r))
          : cr(e, t, n);
        break;
      default:
        cr(e, t, n);
    }
  }
  function Du(e) {
    var t = e.updateQueue;
    if (t !== null) {
      e.updateQueue = null;
      var n = e.stateNode;
      (n === null && (n = e.stateNode = new Hd()),
        t.forEach(function (r) {
          var l = qd.bind(null, e, r);
          n.has(r) || (n.add(r), r.then(l, l));
        }));
    }
  }
  function jn(e, t) {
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
                ((bt = f.stateNode), (Cn = !1));
                break e;
              case 3:
                ((bt = f.stateNode.containerInfo), (Cn = !0));
                break e;
              case 4:
                ((bt = f.stateNode.containerInfo), (Cn = !0));
                break e;
            }
            f = f.return;
          }
          if (bt === null) throw Error(d(160));
          (Lu(o, i, l), (bt = null), (Cn = !1));
          var p = l.alternate;
          (p !== null && (p.return = null), (l.return = null));
        } catch (k) {
          ft(l, t, k);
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
        if ((jn(t, e), Dn(e), r & 4)) {
          try {
            (Fl(3, e, e.return), Ro(3, e));
          } catch (q) {
            ft(e, e.return, q);
          }
          try {
            Fl(5, e, e.return);
          } catch (q) {
            ft(e, e.return, q);
          }
        }
        break;
      case 1:
        (jn(t, e), Dn(e), r & 512 && n !== null && tl(n, n.return));
        break;
      case 5:
        if (
          (jn(t, e),
          Dn(e),
          r & 512 && n !== null && tl(n, n.return),
          e.flags & 32)
        ) {
          var l = e.stateNode;
          try {
            Fn(l, "");
          } catch (q) {
            ft(e, e.return, q);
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
                Pt(l, o),
                Ke(f, i));
              var k = Ke(f, o);
              for (i = 0; i < p.length; i += 2) {
                var b = p[i],
                  P = p[i + 1];
                b === "style"
                  ? sl(l, P)
                  : b === "dangerouslySetInnerHTML"
                    ? yr(l, P)
                    : b === "children"
                      ? Fn(l, P)
                      : we(l, b, P, k);
              }
              switch (f) {
                case "input":
                  Pe(l, o);
                  break;
                case "textarea":
                  Tn(l, o);
                  break;
                case "select":
                  var E = l._wrapperState.wasMultiple;
                  l._wrapperState.wasMultiple = !!o.multiple;
                  var U = o.value;
                  U != null
                    ? zt(l, !!o.multiple, U, !1)
                    : E !== !!o.multiple &&
                      (o.defaultValue != null
                        ? zt(l, !!o.multiple, o.defaultValue, !0)
                        : zt(l, !!o.multiple, o.multiple ? [] : "", !1));
              }
              l[jl] = o;
            } catch (q) {
              ft(e, e.return, q);
            }
        }
        break;
      case 6:
        if ((jn(t, e), Dn(e), r & 4)) {
          if (e.stateNode === null) throw Error(d(162));
          ((l = e.stateNode), (o = e.memoizedProps));
          try {
            l.nodeValue = o;
          } catch (q) {
            ft(e, e.return, q);
          }
        }
        break;
      case 3:
        if (
          (jn(t, e), Dn(e), r & 4 && n !== null && n.memoizedState.isDehydrated)
        )
          try {
            Bt(t.containerInfo);
          } catch (q) {
            ft(e, e.return, q);
          }
        break;
      case 4:
        (jn(t, e), Dn(e));
        break;
      case 13:
        (jn(t, e),
          Dn(e),
          (l = e.child),
          l.flags & 8192 &&
            ((o = l.memoizedState !== null),
            (l.stateNode.isHidden = o),
            !o ||
              (l.alternate !== null && l.alternate.memoizedState !== null) ||
              (gs = nt())),
          r & 4 && Du(e));
        break;
      case 22:
        if (
          ((b = n !== null && n.memoizedState !== null),
          e.mode & 1 ? ((Ft = (k = Ft) || b), jn(t, e), (Ft = k)) : jn(t, e),
          Dn(e),
          r & 8192)
        ) {
          if (
            ((k = e.memoizedState !== null),
            (e.stateNode.isHidden = k) && !b && (e.mode & 1) !== 0)
          )
            for (Q = e, b = e.child; b !== null;) {
              for (P = Q = b; Q !== null;) {
                switch (((E = Q), (U = E.child), E.tag)) {
                  case 0:
                  case 11:
                  case 14:
                  case 15:
                    Fl(4, E, E.return);
                    break;
                  case 1:
                    tl(E, E.return);
                    var G = E.stateNode;
                    if (typeof G.componentWillUnmount == "function") {
                      ((r = E), (n = E.return));
                      try {
                        ((t = r),
                          (G.props = t.memoizedProps),
                          (G.state = t.memoizedState),
                          G.componentWillUnmount());
                      } catch (q) {
                        ft(r, n, q);
                      }
                    }
                    break;
                  case 5:
                    tl(E, E.return);
                    break;
                  case 22:
                    if (E.memoizedState !== null) {
                      $u(P);
                      continue;
                    }
                }
                U !== null ? ((U.return = E), (Q = U)) : $u(P);
              }
              b = b.sibling;
            }
          e: for (b = null, P = e; ;) {
            if (P.tag === 5) {
              if (b === null) {
                b = P;
                try {
                  ((l = P.stateNode),
                    k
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
                        (f.style.display = an("display", i))));
                } catch (q) {
                  ft(e, e.return, q);
                }
              }
            } else if (P.tag === 6) {
              if (b === null)
                try {
                  P.stateNode.nodeValue = k ? "" : P.memoizedProps;
                } catch (q) {
                  ft(e, e.return, q);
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
        (jn(t, e), Dn(e), r & 4 && Du(e));
        break;
      case 21:
        break;
      default:
        (jn(t, e), Dn(e));
    }
  }
  function Dn(e) {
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
            r.flags & 32 && (Fn(l, ""), (r.flags &= -33));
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
        ft(e, e.return, p);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Vd(e, t, n) {
    ((Q = e), Au(e));
  }
  function Au(e, t, n) {
    for (var r = (e.mode & 1) !== 0; Q !== null;) {
      var l = Q,
        o = l.child;
      if (l.tag === 22 && r) {
        var i = l.memoizedState !== null || zo;
        if (!i) {
          var f = l.alternate,
            p = (f !== null && f.memoizedState !== null) || Ft;
          f = zo;
          var k = Ft;
          if (((zo = i), (Ft = p) && !k))
            for (Q = l; Q !== null;)
              ((i = Q),
                (p = i.child),
                i.tag === 22 && i.memoizedState !== null
                  ? Wu(l)
                  : p !== null
                    ? ((p.return = i), (Q = p))
                    : Wu(l));
          for (; o !== null;) ((Q = o), Au(o), (o = o.sibling));
          ((Q = l), (zo = f), (Ft = k));
        }
        Ou(e);
      } else
        (l.subtreeFlags & 8772) !== 0 && o !== null
          ? ((o.return = l), (Q = o))
          : Ou(e);
    }
  }
  function Ou(e) {
    for (; Q !== null;) {
      var t = Q;
      if ((t.flags & 8772) !== 0) {
        var n = t.alternate;
        try {
          if ((t.flags & 8772) !== 0)
            switch (t.tag) {
              case 0:
              case 11:
              case 15:
                Ft || Ro(5, t);
                break;
              case 1:
                var r = t.stateNode;
                if (t.flags & 4 && !Ft)
                  if (n === null) r.componentDidMount();
                  else {
                    var l =
                      t.elementType === t.type
                        ? n.memoizedProps
                        : Mn(t.type, n.memoizedProps);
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
                  var k = t.alternate;
                  if (k !== null) {
                    var b = k.memoizedState;
                    if (b !== null) {
                      var P = b.dehydrated;
                      P !== null && Bt(P);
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
          Ft || (t.flags & 512 && ds(t));
        } catch (E) {
          ft(t, t.return, E);
        }
      }
      if (t === e) {
        Q = null;
        break;
      }
      if (((n = t.sibling), n !== null)) {
        ((n.return = t.return), (Q = n));
        break;
      }
      Q = t.return;
    }
  }
  function $u(e) {
    for (; Q !== null;) {
      var t = Q;
      if (t === e) {
        Q = null;
        break;
      }
      var n = t.sibling;
      if (n !== null) {
        ((n.return = t.return), (Q = n));
        break;
      }
      Q = t.return;
    }
  }
  function Wu(e) {
    for (; Q !== null;) {
      var t = Q;
      try {
        switch (t.tag) {
          case 0:
          case 11:
          case 15:
            var n = t.return;
            try {
              Ro(4, t);
            } catch (p) {
              ft(t, n, p);
            }
            break;
          case 1:
            var r = t.stateNode;
            if (typeof r.componentDidMount == "function") {
              var l = t.return;
              try {
                r.componentDidMount();
              } catch (p) {
                ft(t, l, p);
              }
            }
            var o = t.return;
            try {
              ds(t);
            } catch (p) {
              ft(t, o, p);
            }
            break;
          case 5:
            var i = t.return;
            try {
              ds(t);
            } catch (p) {
              ft(t, i, p);
            }
        }
      } catch (p) {
        ft(t, t.return, p);
      }
      if (t === e) {
        Q = null;
        break;
      }
      var f = t.sibling;
      if (f !== null) {
        ((f.return = t.return), (Q = f));
        break;
      }
      Q = t.return;
    }
  }
  var Bd = Math.ceil,
    _o = J.ReactCurrentDispatcher,
    ms = J.ReactCurrentOwner,
    mn = J.ReactCurrentBatchConfig,
    Oe = 0,
    St = null,
    ht = null,
    Tt = 0,
    ln = 0,
    nl = or(0),
    yt = 0,
    Al = null,
    br = 0,
    Io = 0,
    hs = 0,
    Ol = null,
    Kt = null,
    gs = 0,
    rl = 1 / 0,
    Xn = null,
    Lo = !1,
    vs = null,
    dr = null,
    Do = !1,
    fr = null,
    Fo = 0,
    $l = 0,
    ys = null,
    Ao = -1,
    Oo = 0;
  function Ut() {
    return (Oe & 6) !== 0 ? nt() : Ao !== -1 ? Ao : (Ao = nt());
  }
  function pr(e) {
    return (e.mode & 1) === 0
      ? 1
      : (Oe & 2) !== 0 && Tt !== 0
        ? Tt & -Tt
        : bd.transition !== null
          ? (Oo === 0 && (Oo = He()), Oo)
          : ((e = ke),
            e !== 0 ||
              ((e = window.event), (e = e === void 0 ? 16 : Us(e.type))),
            e);
  }
  function En(e, t, n, r) {
    if (50 < $l) throw (($l = 0), (ys = null), Error(d(185)));
    (Ue(e, n, r),
      ((Oe & 2) === 0 || e !== St) &&
        (e === St && ((Oe & 2) === 0 && (Io |= n), yt === 4 && mr(e, Tt)),
        Gt(e, r),
        n === 1 &&
          Oe === 0 &&
          (t.mode & 1) === 0 &&
          ((rl = nt() + 500), po && sr())));
  }
  function Gt(e, t) {
    var n = e.callbackNode;
    $t(e, t);
    var r = je(e, e === St ? Tt : 0);
    if (r === 0)
      (n !== null && ml(n), (e.callbackNode = null), (e.callbackPriority = 0));
    else if (((t = r & -r), e.callbackPriority !== t)) {
      if ((n != null && ml(n), t === 1))
        (e.tag === 0 ? Ed(Uu.bind(null, e)) : ba(Uu.bind(null, e)),
          Nd(function () {
            (Oe & 6) === 0 && sr();
          }),
          (n = null));
      else {
        switch (_t(r)) {
          case 1:
            n = N;
            break;
          case 4:
            n = j;
            break;
          case 16:
            n = A;
            break;
          case 536870912:
            n = H;
            break;
          default:
            n = A;
        }
        n = Zu(n, Hu.bind(null, e));
      }
      ((e.callbackPriority = t), (e.callbackNode = n));
    }
  }
  function Hu(e, t) {
    if (((Ao = -1), (Oo = 0), (Oe & 6) !== 0)) throw Error(d(327));
    var n = e.callbackNode;
    if (ll() && e.callbackNode !== n) return null;
    var r = je(e, e === St ? Tt : 0);
    if (r === 0) return null;
    if ((r & 30) !== 0 || (r & e.expiredLanes) !== 0 || t) t = $o(e, r);
    else {
      t = r;
      var l = Oe;
      Oe |= 2;
      var o = Bu();
      (St !== e || Tt !== t) && ((Xn = null), (rl = nt() + 500), Pr(e, t));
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
        ht !== null ? (t = 0) : ((St = null), (Tt = 0), (t = yt)));
    }
    if (t !== 0) {
      if (
        (t === 2 && ((l = X(e)), l !== 0 && ((r = l), (t = xs(e, l)))), t === 1)
      )
        throw ((n = Al), Pr(e, 0), mr(e, r), Gt(e, nt()), n);
      if (t === 6) mr(e, r);
      else {
        if (
          ((l = e.current.alternate),
          (r & 30) === 0 &&
            !Xd(l) &&
            ((t = $o(e, r)),
            t === 2 && ((o = X(e)), o !== 0 && ((r = o), (t = xs(e, o)))),
            t === 1))
        )
          throw ((n = Al), Pr(e, 0), mr(e, r), Gt(e, nt()), n);
        switch (((e.finishedWork = l), (e.finishedLanes = r), t)) {
          case 0:
          case 1:
            throw Error(d(345));
          case 2:
            zr(e, Kt, Xn);
            break;
          case 3:
            if (
              (mr(e, r),
              (r & 130023424) === r && ((t = gs + 500 - nt()), 10 < t))
            ) {
              if (je(e, 0) !== 0) break;
              if (((l = e.suspendedLanes), (l & r) !== r)) {
                (Ut(), (e.pingedLanes |= e.suspendedLanes & l));
                break;
              }
              e.timeoutHandle = Ci(zr.bind(null, e, Kt, Xn), t);
              break;
            }
            zr(e, Kt, Xn);
            break;
          case 4:
            if ((mr(e, r), (r & 4194240) === r)) break;
            for (t = e.eventTimes, l = -1; 0 < r;) {
              var i = 31 - ze(r);
              ((o = 1 << i), (i = t[i]), i > l && (l = i), (r &= ~o));
            }
            if (
              ((r = l),
              (r = nt() - r),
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
              e.timeoutHandle = Ci(zr.bind(null, e, Kt, Xn), r);
              break;
            }
            zr(e, Kt, Xn);
            break;
          case 5:
            zr(e, Kt, Xn);
            break;
          default:
            throw Error(d(329));
        }
      }
    }
    return (Gt(e, nt()), e.callbackNode === n ? Hu.bind(null, e) : null);
  }
  function xs(e, t) {
    var n = Ol;
    return (
      e.current.memoizedState.isDehydrated && (Pr(e, t).flags |= 256),
      (e = $o(e, t)),
      e !== 2 && ((t = Kt), (Kt = n), t !== null && ws(t)),
      e
    );
  }
  function ws(e) {
    Kt === null ? (Kt = e) : Kt.push.apply(Kt, e);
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
              if (!Sn(o(), l)) return !1;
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
  function mr(e, t) {
    for (
      t &= ~hs,
        t &= ~Io,
        e.suspendedLanes |= t,
        e.pingedLanes &= ~t,
        e = e.expirationTimes;
      0 < t;
    ) {
      var n = 31 - ze(t),
        r = 1 << n;
      ((e[n] = -1), (t &= ~r));
    }
  }
  function Uu(e) {
    if ((Oe & 6) !== 0) throw Error(d(327));
    ll();
    var t = je(e, 0);
    if ((t & 1) === 0) return (Gt(e, nt()), null);
    var n = $o(e, t);
    if (e.tag !== 0 && n === 2) {
      var r = X(e);
      r !== 0 && ((t = r), (n = xs(e, r)));
    }
    if (n === 1) throw ((n = Al), Pr(e, 0), mr(e, t), Gt(e, nt()), n);
    if (n === 6) throw Error(d(345));
    return (
      (e.finishedWork = e.current.alternate),
      (e.finishedLanes = t),
      zr(e, Kt, Xn),
      Gt(e, nt()),
      null
    );
  }
  function ks(e, t) {
    var n = Oe;
    Oe |= 1;
    try {
      return e(t);
    } finally {
      ((Oe = n), Oe === 0 && ((rl = nt() + 500), po && sr()));
    }
  }
  function Tr(e) {
    fr !== null && fr.tag === 0 && (Oe & 6) === 0 && ll();
    var t = Oe;
    Oe |= 1;
    var n = mn.transition,
      r = ke;
    try {
      if (((mn.transition = null), (ke = 1), e)) return e();
    } finally {
      ((ke = r), (mn.transition = n), (Oe = t), (Oe & 6) === 0 && sr());
    }
  }
  function Ss() {
    ((ln = nl.current), tt(nl));
  }
  function Pr(e, t) {
    ((e.finishedWork = null), (e.finishedLanes = 0));
    var n = e.timeoutHandle;
    if ((n !== -1 && ((e.timeoutHandle = -1), Sd(n)), ht !== null))
      for (n = ht.return; n !== null;) {
        var r = n;
        switch ((zi(r), r.tag)) {
          case 1:
            ((r = r.type.childContextTypes), r != null && co());
            break;
          case 3:
            (Jr(), tt(Xt), tt(It), Vi());
            break;
          case 5:
            Hi(r);
            break;
          case 4:
            Jr();
            break;
          case 13:
            tt(ut);
            break;
          case 19:
            tt(ut);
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
      ((St = e),
      (ht = e = hr(e.current, null)),
      (Tt = ln = t),
      (yt = 0),
      (Al = null),
      (hs = Io = br = 0),
      (Kt = Ol = null),
      Cr !== null)
    ) {
      for (t = 0; t < Cr.length; t++)
        if (((n = Cr[t]), (r = n.interleaved), r !== null)) {
          n.interleaved = null;
          var l = r.next,
            o = n.pending;
          if (o !== null) {
            var i = o.next;
            ((o.next = l), (r.next = i));
          }
          n.pending = r;
        }
      Cr = null;
    }
    return e;
  }
  function Vu(e, t) {
    do {
      var n = ht;
      try {
        if ((Di(), (No.current = Eo), Mo)) {
          for (var r = ct.memoizedState; r !== null;) {
            var l = r.queue;
            (l !== null && (l.pending = null), (r = r.next));
          }
          Mo = !1;
        }
        if (
          ((Er = 0),
          (kt = vt = ct = null),
          (Rl = !1),
          (_l = 0),
          (ms.current = null),
          n === null || n.return === null)
        ) {
          ((yt = 1), (Al = t), (ht = null));
          break;
        }
        e: {
          var o = e,
            i = n.return,
            f = n,
            p = t;
          if (
            ((t = Tt),
            (f.flags |= 32768),
            p !== null && typeof p == "object" && typeof p.then == "function")
          ) {
            var k = p,
              b = f,
              P = b.tag;
            if ((b.mode & 1) === 0 && (P === 0 || P === 11 || P === 15)) {
              var E = b.alternate;
              E
                ? ((b.updateQueue = E.updateQueue),
                  (b.memoizedState = E.memoizedState),
                  (b.lanes = E.lanes))
                : ((b.updateQueue = null), (b.memoizedState = null));
            }
            var U = hu(i);
            if (U !== null) {
              ((U.flags &= -257),
                gu(U, i, f, o, t),
                U.mode & 1 && mu(o, k, t),
                (t = U),
                (p = k));
              var G = t.updateQueue;
              if (G === null) {
                var q = new Set();
                (q.add(p), (t.updateQueue = q));
              } else G.add(p);
              break e;
            } else {
              if ((t & 1) === 0) {
                (mu(o, k, t), Ns());
                break e;
              }
              p = Error(d(426));
            }
          } else if (ot && f.mode & 1) {
            var mt = hu(i);
            if (mt !== null) {
              ((mt.flags & 65536) === 0 && (mt.flags |= 256),
                gu(mt, i, f, o, t),
                Ii(el(p, f)));
              break e;
            }
          }
          ((o = p = el(p, f)),
            yt !== 4 && (yt = 2),
            Ol === null ? (Ol = [o]) : Ol.push(o),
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
                  w = o.stateNode;
                if (
                  (o.flags & 128) === 0 &&
                  (typeof m.getDerivedStateFromError == "function" ||
                    (w !== null &&
                      typeof w.componentDidCatch == "function" &&
                      (dr === null || !dr.has(w))))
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
      } catch (ee) {
        ((t = ee), ht === n && n !== null && (ht = n = n.return));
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
    ((yt === 0 || yt === 3 || yt === 2) && (yt = 4),
      St === null ||
        ((br & 268435455) === 0 && (Io & 268435455) === 0) ||
        mr(St, Tt));
  }
  function $o(e, t) {
    var n = Oe;
    Oe |= 2;
    var r = Bu();
    (St !== e || Tt !== t) && ((Xn = null), Pr(e, t));
    do
      try {
        Yd();
        break;
      } catch (l) {
        Vu(e, l);
      }
    while (!0);
    if ((Di(), (Oe = n), (_o.current = r), ht !== null)) throw Error(d(261));
    return ((St = null), (Tt = 0), yt);
  }
  function Yd() {
    for (; ht !== null;) Xu(ht);
  }
  function Qd() {
    for (; ht !== null && !Ql();) Xu(ht);
  }
  function Xu(e) {
    var t = Gu(e.alternate, e, ln);
    ((e.memoizedProps = e.pendingProps),
      t === null ? Yu(e) : (ht = t),
      (ms.current = null));
  }
  function Yu(e) {
    var t = e;
    do {
      var n = t.alternate;
      if (((e = t.return), (t.flags & 32768) === 0)) {
        if (((n = $d(n, t, ln)), n !== null)) {
          ht = n;
          return;
        }
      } else {
        if (((n = Wd(n, t)), n !== null)) {
          ((n.flags &= 32767), (ht = n));
          return;
        }
        if (e !== null)
          ((e.flags |= 32768), (e.subtreeFlags = 0), (e.deletions = null));
        else {
          ((yt = 6), (ht = null));
          return;
        }
      }
      if (((t = t.sibling), t !== null)) {
        ht = t;
        return;
      }
      ht = t = e;
    } while (t !== null);
    yt === 0 && (yt = 5);
  }
  function zr(e, t, n) {
    var r = ke,
      l = mn.transition;
    try {
      ((mn.transition = null), (ke = 1), Kd(e, t, n, r));
    } finally {
      ((mn.transition = l), (ke = r));
    }
    return null;
  }
  function Kd(e, t, n, r) {
    do ll();
    while (fr !== null);
    if ((Oe & 6) !== 0) throw Error(d(327));
    n = e.finishedWork;
    var l = e.finishedLanes;
    if (n === null) return null;
    if (((e.finishedWork = null), (e.finishedLanes = 0), n === e.current))
      throw Error(d(177));
    ((e.callbackNode = null), (e.callbackPriority = 0));
    var o = n.lanes | n.childLanes;
    if (
      (Ct(e, o),
      e === St && ((ht = St = null), (Tt = 0)),
      ((n.subtreeFlags & 2064) === 0 && (n.flags & 2064) === 0) ||
        Do ||
        ((Do = !0),
        Zu(A, function () {
          return (ll(), null);
        })),
      (o = (n.flags & 15990) !== 0),
      (n.subtreeFlags & 15990) !== 0 || o)
    ) {
      ((o = mn.transition), (mn.transition = null));
      var i = ke;
      ke = 1;
      var f = Oe;
      ((Oe |= 4),
        (ms.current = null),
        Ud(e, n),
        Fu(n, e),
        hd(Ni),
        (wr = !!Si),
        (Ni = Si = null),
        (e.current = n),
        Vd(n),
        Kl(),
        (Oe = f),
        (ke = i),
        (mn.transition = o));
    } else e.current = n;
    if (
      (Do && ((Do = !1), (fr = e), (Fo = l)),
      (o = e.pendingLanes),
      o === 0 && (dr = null),
      Ce(n.stateNode),
      Gt(e, nt()),
      t !== null)
    )
      for (r = e.onRecoverableError, n = 0; n < t.length; n++)
        ((l = t[n]), r(l.value, { componentStack: l.stack, digest: l.digest }));
    if (Lo) throw ((Lo = !1), (e = vs), (vs = null), e);
    return (
      (Fo & 1) !== 0 && e.tag !== 0 && ll(),
      (o = e.pendingLanes),
      (o & 1) !== 0 ? (e === ys ? $l++ : (($l = 0), (ys = e))) : ($l = 0),
      sr(),
      null
    );
  }
  function ll() {
    if (fr !== null) {
      var e = _t(Fo),
        t = mn.transition,
        n = ke;
      try {
        if (((mn.transition = null), (ke = 16 > e ? 16 : e), fr === null))
          var r = !1;
        else {
          if (((e = fr), (fr = null), (Fo = 0), (Oe & 6) !== 0))
            throw Error(d(331));
          var l = Oe;
          for (Oe |= 4, Q = e.current; Q !== null;) {
            var o = Q,
              i = o.child;
            if ((Q.flags & 16) !== 0) {
              var f = o.deletions;
              if (f !== null) {
                for (var p = 0; p < f.length; p++) {
                  var k = f[p];
                  for (Q = k; Q !== null;) {
                    var b = Q;
                    switch (b.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Fl(8, b, o);
                    }
                    var P = b.child;
                    if (P !== null) ((P.return = b), (Q = P));
                    else
                      for (; Q !== null;) {
                        b = Q;
                        var E = b.sibling,
                          U = b.return;
                        if ((Ru(b), b === k)) {
                          Q = null;
                          break;
                        }
                        if (E !== null) {
                          ((E.return = U), (Q = E));
                          break;
                        }
                        Q = U;
                      }
                  }
                }
                var G = o.alternate;
                if (G !== null) {
                  var q = G.child;
                  if (q !== null) {
                    G.child = null;
                    do {
                      var mt = q.sibling;
                      ((q.sibling = null), (q = mt));
                    } while (q !== null);
                  }
                }
                Q = o;
              }
            }
            if ((o.subtreeFlags & 2064) !== 0 && i !== null)
              ((i.return = o), (Q = i));
            else
              e: for (; Q !== null;) {
                if (((o = Q), (o.flags & 2048) !== 0))
                  switch (o.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Fl(9, o, o.return);
                  }
                var x = o.sibling;
                if (x !== null) {
                  ((x.return = o.return), (Q = x));
                  break e;
                }
                Q = o.return;
              }
          }
          var m = e.current;
          for (Q = m; Q !== null;) {
            i = Q;
            var w = i.child;
            if ((i.subtreeFlags & 2064) !== 0 && w !== null)
              ((w.return = i), (Q = w));
            else
              e: for (i = m; Q !== null;) {
                if (((f = Q), (f.flags & 2048) !== 0))
                  try {
                    switch (f.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Ro(9, f);
                    }
                  } catch (ee) {
                    ft(f, f.return, ee);
                  }
                if (f === i) {
                  Q = null;
                  break e;
                }
                var D = f.sibling;
                if (D !== null) {
                  ((D.return = f.return), (Q = D));
                  break e;
                }
                Q = f.return;
              }
          }
          if (
            ((Oe = l),
            sr(),
            ge && typeof ge.onPostCommitFiberRoot == "function")
          )
            try {
              ge.onPostCommitFiberRoot(Ne, e);
            } catch {}
          r = !0;
        }
        return r;
      } finally {
        ((ke = n), (mn.transition = t));
      }
    }
    return !1;
  }
  function Qu(e, t, n) {
    ((t = el(n, t)),
      (t = fu(e, t, 1)),
      (e = ur(e, t, 1)),
      (t = Ut()),
      e !== null && (Ue(e, 1, t), Gt(e, t)));
  }
  function ft(e, t, n) {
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
              (dr === null || !dr.has(r)))
          ) {
            ((e = el(n, e)),
              (e = pu(t, e, 1)),
              (t = ur(t, e, 1)),
              (e = Ut()),
              t !== null && (Ue(t, 1, e), Gt(t, e)));
            break;
          }
        }
        t = t.return;
      }
  }
  function Gd(e, t, n) {
    var r = e.pingCache;
    (r !== null && r.delete(t),
      (t = Ut()),
      (e.pingedLanes |= e.suspendedLanes & n),
      St === e &&
        (Tt & n) === n &&
        (yt === 4 || (yt === 3 && (Tt & 130023424) === Tt && 500 > nt() - gs)
          ? Pr(e, 0)
          : (hs |= n)),
      Gt(e, t));
  }
  function Ku(e, t) {
    t === 0 &&
      ((e.mode & 1) === 0
        ? (t = 1)
        : ((t = Me), (Me <<= 1), (Me & 130023424) === 0 && (Me = 4194304)));
    var n = Ut();
    ((e = Un(e, t)), e !== null && (Ue(e, t, n), Gt(e, n)));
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
      if (e.memoizedProps !== t.pendingProps || Xt.current) Qt = !0;
      else {
        if ((e.lanes & n) === 0 && (t.flags & 128) === 0)
          return ((Qt = !1), Od(e, t, n));
        Qt = (e.flags & 131072) !== 0;
      }
    else ((Qt = !1), ot && (t.flags & 1048576) !== 0 && Ta(t, ho, t.index));
    switch (((t.lanes = 0), t.tag)) {
      case 2:
        var r = t.type;
        (Po(e, t), (e = t.pendingProps));
        var l = Xr(t, It.current);
        (qr(t, n), (l = Yi(null, t, r, e, l, n)));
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
              Yt(r) ? ((o = !0), fo(t)) : (o = !1),
              (t.memoizedState =
                l.state !== null && l.state !== void 0 ? l.state : null),
              $i(t),
              (l.updater = bo),
              (t.stateNode = l),
              (l._reactInternals = t),
              es(t, r, e, n),
              (t = ls(null, t, r, !0, o, n)))
            : ((t.tag = 0), ot && o && Pi(t), Ht(null, t, l, n), (t = t.child)),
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
            (e = Mn(r, e)),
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
              t = yu(null, t, r, Mn(r.type, e), n);
              break e;
          }
          throw Error(d(306, r, ""));
        }
        return t;
      case 0:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : Mn(r, l)),
          rs(e, t, r, l, n)
        );
      case 1:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : Mn(r, l)),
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
              ((l = el(Error(d(423)), t)), (t = Mu(e, t, r, n, l)));
              break e;
            } else if (r !== l) {
              ((l = el(Error(d(424)), t)), (t = Mu(e, t, r, n, l)));
              break e;
            } else
              for (
                rn = lr(t.stateNode.containerInfo.firstChild),
                  nn = t,
                  ot = !0,
                  Nn = null,
                  n = Da(t, null, r, n),
                  t.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 4096), (n = n.sibling));
          else {
            if ((Kr(), r === l)) {
              t = Bn(e, t, n);
              break e;
            }
            Ht(e, t, r, n);
          }
          t = t.child;
        }
        return t;
      case 5:
        return (
          Wa(t),
          e === null && _i(t),
          (r = t.type),
          (l = t.pendingProps),
          (o = e !== null ? e.memoizedProps : null),
          (i = l.children),
          Mi(r, l) ? (i = null) : o !== null && Mi(r, o) && (t.flags |= 32),
          ku(e, t),
          Ht(e, t, i, n),
          t.child
        );
      case 6:
        return (e === null && _i(t), null);
      case 13:
        return Cu(e, t, n);
      case 4:
        return (
          Wi(t, t.stateNode.containerInfo),
          (r = t.pendingProps),
          e === null ? (t.child = Gr(t, null, r, n)) : Ht(e, t, r, n),
          t.child
        );
      case 11:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : Mn(r, l)),
          vu(e, t, r, l, n)
        );
      case 7:
        return (Ht(e, t, t.pendingProps, n), t.child);
      case 8:
        return (Ht(e, t, t.pendingProps.children, n), t.child);
      case 12:
        return (Ht(e, t, t.pendingProps.children, n), t.child);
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
            if (Sn(o.value, i)) {
              if (o.children === l.children && !Xt.current) {
                t = Bn(e, t, n);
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
                        ((p = Vn(-1, n & -n)), (p.tag = 2));
                        var k = o.updateQueue;
                        if (k !== null) {
                          k = k.shared;
                          var b = k.pending;
                          (b === null
                            ? (p.next = p)
                            : ((p.next = b.next), (b.next = p)),
                            (k.pending = p));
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
          (Ht(e, t, l.children, n), (t = t.child));
        }
        return t;
      case 9:
        return (
          (l = t.type),
          (r = t.pendingProps.children),
          qr(t, n),
          (l = fn(l)),
          (r = r(l)),
          (t.flags |= 1),
          Ht(e, t, r, n),
          t.child
        );
      case 14:
        return (
          (r = t.type),
          (l = Mn(r, t.pendingProps)),
          (l = Mn(r.type, l)),
          yu(e, t, r, l, n)
        );
      case 15:
        return xu(e, t, t.type, t.pendingProps, n);
      case 17:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : Mn(r, l)),
          Po(e, t),
          (t.tag = 1),
          Yt(r) ? ((e = !0), fo(t)) : (e = !1),
          qr(t, n),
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
    return pl(e, t);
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
  function hn(e, t, n, r) {
    return new Jd(e, t, n, r);
  }
  function Ms(e) {
    return ((e = e.prototype), !(!e || !e.isReactComponent));
  }
  function ef(e) {
    if (typeof e == "function") return Ms(e) ? 1 : 0;
    if (e != null) {
      if (((e = e.$$typeof), e === _e)) return 11;
      if (e === it) return 14;
    }
    return 2;
  }
  function hr(e, t) {
    var n = e.alternate;
    return (
      n === null
        ? ((n = hn(e.tag, t, e.key, e.mode)),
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
  function Wo(e, t, n, r, l, o) {
    var i = 2;
    if (((r = e), typeof e == "function")) Ms(e) && (i = 1);
    else if (typeof e == "string") i = 5;
    else
      e: switch (e) {
        case Re:
          return Rr(n.children, l, o, t);
        case oe:
          ((i = 8), (l |= 8));
          break;
        case De:
          return (
            (e = hn(12, n, t, l | 2)),
            (e.elementType = De),
            (e.lanes = o),
            e
          );
        case ye:
          return (
            (e = hn(13, n, t, l)),
            (e.elementType = ye),
            (e.lanes = o),
            e
          );
        case $e:
          return (
            (e = hn(19, n, t, l)),
            (e.elementType = $e),
            (e.lanes = o),
            e
          );
        case re:
          return Ho(n, l, o, t);
        default:
          if (typeof e == "object" && e !== null)
            switch (e.$$typeof) {
              case fe:
                i = 10;
                break e;
              case ve:
                i = 9;
                break e;
              case _e:
                i = 11;
                break e;
              case it:
                i = 14;
                break e;
              case _:
                ((i = 16), (r = null));
                break e;
            }
          throw Error(d(130, e == null ? e : typeof e, ""));
      }
    return (
      (t = hn(i, n, t, l)),
      (t.elementType = e),
      (t.type = r),
      (t.lanes = o),
      t
    );
  }
  function Rr(e, t, n, r) {
    return ((e = hn(7, e, r, t)), (e.lanes = n), e);
  }
  function Ho(e, t, n, r) {
    return (
      (e = hn(22, e, r, t)),
      (e.elementType = re),
      (e.lanes = n),
      (e.stateNode = { isHidden: !1 }),
      e
    );
  }
  function Cs(e, t, n) {
    return ((e = hn(6, e, null, t)), (e.lanes = n), e);
  }
  function js(e, t, n) {
    return (
      (t = hn(4, e.children !== null ? e.children : [], e.key, t)),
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
      (this.eventTimes = rt(0)),
      (this.expirationTimes = rt(-1)),
      (this.entangledLanes =
        this.finishedLanes =
        this.mutableReadLanes =
        this.expiredLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = rt(0)),
      (this.identifierPrefix = r),
      (this.onRecoverableError = l),
      (this.mutableSourceEagerHydrationData = null));
  }
  function Es(e, t, n, r, l, o, i, f, p) {
    return (
      (e = new tf(e, t, n, f, p)),
      t === 1 ? ((t = 1), o === !0 && (t |= 8)) : (t = 0),
      (o = hn(3, null, null, t)),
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
      $$typeof: Ve,
      key: r == null ? null : "" + r,
      children: e,
      containerInfo: t,
      implementation: n,
    };
  }
  function qu(e) {
    if (!e) return ir;
    e = e._reactInternals;
    e: {
      if (An(e) !== e || e.tag !== 1) throw Error(d(170));
      var t = e;
      do {
        switch (t.tag) {
          case 3:
            t = t.stateNode.context;
            break e;
          case 1:
            if (Yt(t.type)) {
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
      if (Yt(n)) return ja(e, n, t);
    }
    return t;
  }
  function Ju(e, t, n, r, l, o, i, f, p) {
    return (
      (e = Es(n, r, !0, e, l, o, i, f, p)),
      (e.context = qu(null)),
      (n = e.current),
      (r = Ut()),
      (l = pr(n)),
      (o = Vn(r, l)),
      (o.callback = t ?? null),
      ur(n, o, l),
      (e.current.lanes = l),
      Ue(e, l, r),
      Gt(e, r),
      e
    );
  }
  function Uo(e, t, n, r) {
    var l = t.current,
      o = Ut(),
      i = pr(l);
    return (
      (n = qu(n)),
      t.context === null ? (t.context = n) : (t.pendingContext = n),
      (t = Vn(o, i)),
      (t.payload = { element: e }),
      (r = r === void 0 ? null : r),
      r !== null && (t.callback = r),
      (e = ur(l, t, i)),
      e !== null && (En(e, l, i, o), wo(e, l, i)),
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
          (Tr(function () {
            Uo(null, e, null, null);
          }),
            (t[On] = null));
        }
      }));
  function Bo(e) {
    this._internalRoot = e;
  }
  Bo.prototype.unstable_scheduleHydration = function (e) {
    if (e) {
      var t = Ge();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < Et.length && t !== 0 && t < Et[n].priority; n++);
      (Et.splice(n, 0, e), n === 0 && Fr(e));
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
          var k = Vo(i);
          o.call(k);
        };
      }
      var i = Ju(t, r, e, 0, null, !1, !1, "", nc);
      return (
        (e._reactRootContainer = i),
        (e[On] = i.current),
        Ml(e.nodeType === 8 ? e.parentNode : e),
        Tr(),
        i
      );
    }
    for (; (l = e.lastChild);) e.removeChild(l);
    if (typeof r == "function") {
      var f = r;
      r = function () {
        var k = Vo(p);
        f.call(k);
      };
    }
    var p = Es(e, 0, !1, null, null, !1, !1, "", nc);
    return (
      (e._reactRootContainer = p),
      (e[On] = p.current),
      Ml(e.nodeType === 8 ? e.parentNode : e),
      Tr(function () {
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
  ((dt = function (e) {
    switch (e.tag) {
      case 3:
        var t = e.stateNode;
        if (t.current.memoizedState.isDehydrated) {
          var n = at(t.pendingLanes);
          n !== 0 &&
            (Qe(t, n | 1),
            Gt(t, nt()),
            (Oe & 6) === 0 && ((rl = nt() + 500), sr()));
        }
        break;
      case 13:
        (Tr(function () {
          var r = Un(e, 1);
          if (r !== null) {
            var l = Ut();
            En(r, e, 1, l);
          }
        }),
          bs(e, 1));
    }
  }),
    (wt = function (e) {
      if (e.tag === 13) {
        var t = Un(e, 134217728);
        if (t !== null) {
          var n = Ut();
          En(t, e, 134217728, n);
        }
        bs(e, 134217728);
      }
    }),
    (Ae = function (e) {
      if (e.tag === 13) {
        var t = pr(e),
          n = Un(e, t);
        if (n !== null) {
          var r = Ut();
          En(n, e, t, r);
        }
        bs(e, t);
      }
    }),
    (Ge = function () {
      return ke;
    }),
    (pt = function (e, t) {
      var n = ke;
      try {
        return ((ke = e), t());
      } finally {
        ke = n;
      }
    }),
    (Rn = function (e, t, n) {
      switch (t) {
        case "input":
          if ((Pe(e, n), (t = n.name), n.type === "radio" && t != null)) {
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
                (qe(r), Pe(r, l));
              }
            }
          }
          break;
        case "textarea":
          Tn(e, n);
          break;
        case "select":
          ((t = n.value), t != null && zt(e, !!n.multiple, t, !1));
      }
    }),
    (Vl = ks),
    (Bl = Tr));
  var of = { usingClientEntryPoint: !1, Events: [El, Vr, uo, _r, Ul, ks] },
    Wl = {
      findFiberByHostInstance: kr,
      bundleType: 0,
      version: "18.3.1",
      rendererPackageName: "react-dom",
    },
    sf = {
      bundleType: Wl.bundleType,
      version: Wl.version,
      rendererPackageName: Wl.rendererPackageName,
      rendererConfig: Wl.rendererConfig,
      overrideHookState: null,
      overrideHookStateDeletePath: null,
      overrideHookStateRenamePath: null,
      overrideProps: null,
      overridePropsDeletePath: null,
      overridePropsRenamePath: null,
      setErrorHandler: null,
      setSuspenseHandler: null,
      scheduleUpdate: null,
      currentDispatcherRef: J.ReactCurrentDispatcher,
      findHostInstanceByFiber: function (e) {
        return ((e = dl(e)), e === null ? null : e.stateNode);
      },
      findFiberByHostInstance: Wl.findFiberByHostInstance || rf,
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
        ((Ne = Qo.inject(sf)), (ge = Qo));
      } catch {}
  }
  return (
    (Zt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = of),
    (Zt.createPortal = function (e, t) {
      var n =
        2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!Ps(t)) throw Error(d(200));
      return nf(e, t, null, n);
    }),
    (Zt.createRoot = function (e, t) {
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
        (e[On] = t.current),
        Ml(e.nodeType === 8 ? e.parentNode : e),
        new Ts(t)
      );
    }),
    (Zt.findDOMNode = function (e) {
      if (e == null) return null;
      if (e.nodeType === 1) return e;
      var t = e._reactInternals;
      if (t === void 0)
        throw typeof e.render == "function"
          ? Error(d(188))
          : ((e = Object.keys(e).join(",")), Error(d(268, e)));
      return ((e = dl(t)), (e = e === null ? null : e.stateNode), e);
    }),
    (Zt.flushSync = function (e) {
      return Tr(e);
    }),
    (Zt.hydrate = function (e, t, n) {
      if (!Xo(t)) throw Error(d(200));
      return Yo(null, e, t, !0, n);
    }),
    (Zt.hydrateRoot = function (e, t, n) {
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
        (e[On] = t.current),
        Ml(e),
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
    (Zt.render = function (e, t, n) {
      if (!Xo(t)) throw Error(d(200));
      return Yo(null, e, t, !1, n);
    }),
    (Zt.unmountComponentAtNode = function (e) {
      if (!Xo(e)) throw Error(d(40));
      return e._reactRootContainer
        ? (Tr(function () {
            Yo(null, null, e, !1, function () {
              ((e._reactRootContainer = null), (e[On] = null));
            });
          }),
          !0)
        : !1;
    }),
    (Zt.unstable_batchedUpdates = ks),
    (Zt.unstable_renderSubtreeIntoContainer = function (e, t, n, r) {
      if (!Xo(n)) throw Error(d(200));
      if (e == null || e._reactInternals === void 0) throw Error(d(38));
      return Yo(e, t, n, !1, r);
    }),
    (Zt.version = "18.3.1-next-f1338f8080-20240426"),
    Zt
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
      .filter((a, d, S) => !!a && a.trim() !== "" && S.indexOf(a) === d)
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
 */ const kf = il.forwardRef(
  (
    {
      color: u = "currentColor",
      size: a = 24,
      strokeWidth: d = 2,
      absoluteStrokeWidth: S,
      className: v = "",
      children: h,
      iconNode: I,
      ...$
    },
    g,
  ) =>
    il.createElement(
      "svg",
      {
        ref: g,
        ...wf,
        width: a,
        height: a,
        stroke: u,
        strokeWidth: S ? (Number(d) * 24) / Number(a) : d,
        className: Sc("lucide", v),
        ...$,
      },
      [
        ...I.map(([F, T]) => il.createElement(F, T)),
        ...(Array.isArray(h) ? h : [h]),
      ],
    ),
);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ee = (u, a) => {
  const d = il.forwardRef(({ className: S, ...v }, h) =>
    il.createElement(kf, {
      ref: h,
      iconNode: a,
      className: Sc(`lucide-${xf(u)}`, S),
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
 */ const Sf = Ee("Activity", [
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
 */ const Nc = Ee("AppWindow", [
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
 */ const Mc = Ee("Camera", [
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
 */ const Cc = Ee("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Nf = Ee("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Mf = Ee("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Cf = Ee("CircleDot", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jc = Ee("Crosshair", [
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
 */ const jf = Ee("Download", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
  ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ec = Ee("Gauge", [
  ["path", { d: "m12 14 4-4", key: "9kzdfg" }],
  ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0", key: "19p75a" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ef = Ee("LoaderCircle", [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const bf = Ee("Maximize2", [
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
 */ const Tf = Ee("MicOff", [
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
 */ const bc = Ee("Mic", [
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
 */ const Tc = Ee("Monitor", [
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
 */ const Pf = Ee("MousePointerClick", [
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
 */ const zf = Ee("MousePointer", [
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
 */ const Rf = Ee("Move", [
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
 */ const _f = Ee("Palette", [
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
 */ const If = Ee("Pause", [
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
 */ const Lf = Ee("Play", [
  ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Df = Ee("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ff = Ee("RefreshCw", [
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
 */ const Af = Ee("RotateCcw", [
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
 */ const Of = Ee("Scan", [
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
 */ const fc = Ee("Scissors", [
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
 */ const $f = Ee("Settings", [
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
 */ const Wf = Ee("ShieldAlert", [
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
 */ const Hf = Ee("Smartphone", [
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
 */ const Ws = Ee("Sparkles", [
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
 */ const Pc = Ee("Square", [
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
 */ const pc = Ee("Trash2", [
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
 */ const Uf = Ee("Undo2", [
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
 */ const Vf = Ee("Upload", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "17 8 12 3 7 8", key: "t8dd8p" }],
  ["line", { x1: "12", x2: "12", y1: "3", y2: "15", key: "widbto" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Bf = Ee("VideoOff", [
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
 */ const zc = Ee("Video", [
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
 */ const Xf = Ee("Volume2", [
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
 */ const Yf = Ee("VolumeX", [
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
 */ const Hs = Ee("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const mc = Ee("ZoomIn", [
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
    S = 16;
  for (let h = 0; h <= 12 * 1e3; h += S) {
    let I = 0;
    for (; I < a.length - 2 && a[I + 1].t < h;) I++;
    const $ = a[I],
      g = a[I + 1],
      F = Math.max(1, g.t - $.t),
      T = Math.max(0, Math.min(1, (h - $.t) / F)),
      C = T * T * (3 - 2 * T),
      R = $.x + (g.x - $.x) * C,
      W = $.y + (g.y - $.y) * C;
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
function Qf(u, a, d, S) {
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
    I = S < 2.2 ? 1 : S < 3.8 ? 2 : 1;
  (h.forEach((ne, we) => {
    const J = d * ne.y,
      se = we === I;
    (se &&
      ((u.fillStyle = "rgba(99, 102, 241, 0.18)"),
      u.beginPath(),
      u.roundRect(a * 0.018, J - d * 0.032, v - a * 0.036, d * 0.058, 10),
      u.fill(),
      (u.strokeStyle = "rgba(99, 102, 241, 0.5)"),
      u.stroke()),
      (u.fillStyle = se ? "#a5b4fc" : "#94a3b8"),
      (u.font = `${se ? "600" : "500"} ${Math.round(a * 0.0115)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(ne.label, a * 0.035, J + d * 0.004));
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
    C = S >= 7.15 && S <= 9.8;
  ((u.fillStyle = C ? "#10b981" : "#6366f1"),
    u.beginPath(),
    u.roundRect($, g, F, T, 10),
    u.fill(),
    (u.fillStyle = "#ffffff"),
    (u.font = `600 ${Math.round(a * 0.012)}px -apple-system, BlinkMacSystemFont, sans-serif`),
    u.fillText(
      C ? "✓ Production Live" : "⚡ Deploy v2.4",
      $ + a * 0.025,
      g + T * 0.62,
    ),
    [
      { title: "ACTIVE USERS", val: "128,490", delta: "+24.8%", x: 0.25 },
      { title: "CONVERSION RATE", val: "6.84%", delta: "+1.42%", x: 0.49 },
      { title: "LATENCY (P95)", val: "18.2 ms", delta: "-6.4 ms", x: 0.73 },
    ].forEach((ne, we) => {
      const J = a * ne.x,
        se = d * 0.26,
        Ve = a * 0.21,
        Re = d * 0.21,
        oe = we === 1 && S >= 4.2 && S <= 6.2;
      ((u.fillStyle = oe ? "#1e2436" : "#161923"),
        u.beginPath(),
        u.roundRect(J, se, Ve, Re, 14),
        u.fill(),
        (u.strokeStyle = oe ? "#6366f1" : "#262b3c"),
        (u.lineWidth = oe ? 2 : 1),
        u.stroke(),
        (u.fillStyle = "#94a3b8"),
        (u.font = `600 ${Math.round(a * 0.0095)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(ne.title, J + a * 0.018, se + d * 0.055),
        (u.fillStyle = "#f8fafc"),
        (u.font = `700 ${Math.round(a * 0.022)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(ne.val, J + a * 0.018, se + d * 0.13),
        (u.fillStyle = "#34d399"),
        (u.font = `600 ${Math.round(a * 0.011)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(ne.delta, J + a * 0.018, se + d * 0.175));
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
  const te = 24;
  for (let ne = 0; ne <= te; ne++) {
    const we = W + a * 0.03 + (ne / te) * (O - a * 0.06),
      J =
        Math.sin(ne * 0.45 + S * 1.8) * (V * 0.16) +
        Math.cos(ne * 0.22 - S * 0.9) * (V * 0.1),
      se = ce + V * 0.56 - (ne / te) * (V * 0.18) + J;
    ne === 0 ? u.moveTo(we, se) : u.lineTo(we, se);
  }
  if (
    ((u.strokeStyle = "#818cf8"),
    (u.lineWidth = 3.5),
    u.stroke(),
    u.restore(),
    S >= 7.25 && S <= 9.35)
  ) {
    ((u.fillStyle = "rgba(9, 11, 17, 0.68)"), u.fillRect(0, 0, a, d));
    const ne = a * 0.36,
      we = d * 0.32,
      J = (a - ne) / 2,
      se = (d - we) / 2;
    ((u.fillStyle = "#1b2030"),
      u.beginPath(),
      u.roundRect(J, se, ne, we, 18),
      u.fill(),
      (u.strokeStyle = "#6366f1"),
      (u.lineWidth = 2),
      u.stroke(),
      (u.fillStyle = "#f8fafc"),
      (u.font = `700 ${Math.round(a * 0.016)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText("Confirm Production Rollout", J + a * 0.03, se + d * 0.09),
      (u.fillStyle = "#94a3b8"),
      (u.font = `400 ${Math.round(a * 0.011)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(
        "All 14 edge regions passed health checks.",
        J + a * 0.03,
        se + d * 0.15,
      ));
    const Ve = S >= 8.4;
    ((u.fillStyle = Ve ? "#10b981" : "#4f46e5"),
      u.beginPath(),
      u.roundRect(J + a * 0.03, se + d * 0.2, ne - a * 0.06, d * 0.075, 10),
      u.fill(),
      (u.fillStyle = "#ffffff"),
      (u.font = `600 ${Math.round(a * 0.012)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(
        Ve ? "✓ Deployed Successfully!" : "Confirm & Ship Now",
        J + a * 0.11,
        se + d * 0.248,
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
function ol(u, a, d, S, v, h) {
  const I = Math.min(h, 0.05),
    $ = -S * (u - d),
    g = -v * a,
    F = $ + g,
    T = a + F * I;
  return { value: u + T * I, velocity: T };
}
function gc(u, a) {
  const d = u.filter((I) => I.type === "down");
  if (d.length === 0) return [];
  const S = [],
    v = 0.25,
    h = 1.65;
  for (let I = 0; I < d.length; I++) {
    const $ = d[I],
      g = $.t / 1e3,
      F = Math.max(0, Number((g - v).toFixed(2))),
      T = Math.min(Math.max(a, g + 1), Number((g + h).toFixed(2))),
      C = S[S.length - 1];
    C && F <= C.endTime + 0.35
      ? ((C.endTime = Math.max(C.endTime, T)),
        Math.hypot($.x - C.targetX, $.y - C.targetY) > 0.14
          ? (C.mode = "follow-cursor")
          : ((C.targetX = Number(((C.targetX + $.x) / 2).toFixed(3))),
            (C.targetY = Number(((C.targetY + $.y) / 2).toFixed(3)))))
      : S.push({
          id: `zoom-${Date.now()}-${I}`,
          startTime: F,
          endTime: Math.max(F + 0.8, T),
          scale: 2,
          targetX: Number($.x.toFixed(3)),
          targetY: Number($.y.toFixed(3)),
          mode: "follow-cursor",
          label: `自动缩放 #${S.length + 1}`,
        });
  }
  return S;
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
  let S = 0,
    v = u.length - 1;
  for (; S < v;) {
    const W = (S + v + 1) >> 1;
    u[W].t <= d ? (S = W) : (v = W - 1);
  }
  const h = u[S],
    I = u[Math.min(u.length - 1, S + 1)];
  let $ = h.x,
    g = h.y;
  if (I && I.t > h.t && d >= h.t && d <= I.t) {
    const W = (d - h.t) / (I.t - h.t);
    (($ = h.x + (I.x - h.x) * W), (g = h.y + (I.y - h.y) * W));
  }
  let F = null,
    T = $,
    C = g,
    R = !1;
  for (let W = S; W >= 0; W--) {
    const ce = d - u[W].t;
    if (ce > 600) break;
    if (u[W].type === "down" && ce >= 0) {
      ((F = ce), (T = u[W].x), (C = u[W].y), ce < 160 && (R = !0));
      break;
    }
  }
  return {
    x: $,
    y: g,
    isPressed: R,
    recentClickAgeMs: F,
    clickX: T,
    clickY: C,
  };
}
function Ds(u, a, d, S = 1) {
  const v = Math.max(0.25, Math.min(8, S || 1)),
    h = Math.max(0, a),
    I = Math.max(h + 0.05, d),
    $ =
      u && u.length > 0
        ? [...u].sort((T, C) => T.startTime - C.startTime)
        : [{ id: "default-clip", startTime: h, endTime: I, speed: 1 }],
    g = [];
  let F = 0;
  for (const T of $) {
    if (T.deleted) continue;
    const C = Math.max(h, T.startTime),
      R = Math.min(I, T.endTime),
      W = R - C;
    if (W <= 0.001) continue;
    const O = Math.max(0.25, Math.min(8, T.speed || 1)) * v,
      V = W / O;
    (g.push({
      clipId: T.id,
      sourceStart: Number(C.toFixed(4)),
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
  const S = u.slices[0];
  return {
    sourceTime: S.sourceStart,
    sliceIndex: 0,
    slice: S,
    effectiveSpeed: S.effectiveSpeed,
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
    S = u.slices[d];
  return {
    outputTime: S.outputEnd,
    snappedSourceTime: S.sourceEnd,
    sliceIndex: d,
    slice: S,
    wasInDeletedGap: !0,
  };
}
function Kf(u, a, d, S) {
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
    if (S) {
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
    trackerStartEpochMs: S,
    captureBounds: v,
    areaCrop: h,
  } = u;
  if (!a || a.length === 0) return [];
  const I = d !== void 0 && S !== void 0 ? d - S : 0,
    $ = [];
  for (const g of a) {
    const F = g.epochMs !== void 0 && d !== void 0 ? g.epochMs - d : g.t - I;
    if (F < -50) continue;
    const T = Math.max(0, Number(F.toFixed(1)));
    if (g.inBounds === !1) continue;
    let C = g.x,
      R = g.y;
    (typeof g.relX == "number" &&
    typeof g.relY == "number" &&
    typeof g.screenW == "number" &&
    typeof g.screenH == "number" &&
    g.screenW > 1 &&
    g.screenH > 1
      ? ((C = g.relX / g.screenW), (R = g.relY / g.screenH))
      : typeof g.rawX == "number" &&
          typeof g.rawY == "number" &&
          typeof g.targetX == "number" &&
          typeof g.targetY == "number" &&
          typeof g.screenW == "number" &&
          typeof g.screenH == "number" &&
          g.screenW > 1 &&
          g.screenH > 1
        ? ((C = (g.rawX - g.targetX) / g.screenW),
          (R = (g.rawY - g.targetY) / g.screenH))
        : v &&
          v.width > 1 &&
          v.height > 1 &&
          typeof g.rawX == "number" &&
          typeof g.rawY == "number" &&
          ((C = (g.rawX - v.x) / v.width), (R = (g.rawY - v.y) / v.height)),
      !(C < 0 || C > 1 || R < 0 || R > 1) &&
        ((h &&
          h.w > 0.02 &&
          h.h > 0.02 &&
          ((C = (C - h.x) / h.w),
          (R = (R - h.y) / h.h),
          C < 0 || C > 1 || R < 0 || R > 1)) ||
          $.push({
            ...g,
            t: T,
            x: Number(C.toFixed(4)),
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
      const S = a / Math.max(1, d),
        v = 1920,
        h = Math.round(v / S);
      return { width: v, height: h };
    }
  }
}
let gn = null,
  Go = null;
function Gf(u, a, d, S, v, h, I, $, g, F) {
  if (a.readyState >= 2 && !a.seeking && a.videoWidth > 0 && a.videoHeight > 0)
    try {
      if ((u.drawImage(a, d, S, v, h, I, $, g, F), typeof document < "u")) {
        const C = Math.max(1, Math.round(g)),
          R = Math.max(1, Math.round(F));
        (gn ||
          ((gn = document.createElement("canvas")), (Go = gn.getContext("2d"))),
          gn &&
            Go &&
            ((gn.width !== C || gn.height !== R) &&
              ((gn.width = C), (gn.height = R)),
            Go.clearRect(0, 0, C, R),
            Go.drawImage(a, d, S, v, h, 0, 0, C, R)));
      }
      return !0;
    } catch {}
  if (gn && gn.width > 0 && gn.height > 0)
    return (u.drawImage(gn, I, $, g, F), !0);
  if (a.videoWidth > 0 && a.videoHeight > 0)
    try {
      return (u.drawImage(a, d, S, v, h, I, $, g, F), !0);
    } catch {}
  return !1;
}
function wc(u) {
  const {
    ctx: a,
    canvasW: d,
    canvasH: S,
    videoEl: v,
    webcamEl: h,
    isDemoMode: I,
    timeSec: $,
    config: g,
    springState: F,
    mouseEvents: T,
    areaCrop: C,
  } = u;
  (a.save(), a.clearRect(0, 0, d, S));
  const R = Fs.find((ie) => ie.id === g.wallpaperId) || Fs[0];
  if (g.wallpaperId === "custom-solid")
    ((a.fillStyle = g.customColor || "#1e1b4b"), a.fillRect(0, 0, d, S));
  else {
    const ie = (R.angle * Math.PI) / 180,
      st = d / 2,
      qe = S / 2,
      Le = Math.hypot(d, S) / 2,
      Xe = a.createLinearGradient(
        st - Math.cos(ie) * Le,
        qe - Math.sin(ie) * Le,
        st + Math.cos(ie) * Le,
        qe + Math.sin(ie) * Le,
      );
    (Xe.addColorStop(0, R.stops[0]),
      Xe.addColorStop(0.52, R.stops[1]),
      Xe.addColorStop(1, R.stops[2]),
      (a.fillStyle = Xe),
      a.fillRect(0, 0, d, S));
    const Mt = a.createRadialGradient(
      d * 0.25,
      S * 0.2,
      10,
      d * 0.5,
      S * 0.5,
      d * 0.75,
    );
    (Mt.addColorStop(0, "rgba(255, 255, 255, 0.10)"),
      Mt.addColorStop(1, "rgba(0, 0, 0, 0.18)"),
      (a.fillStyle = Mt),
      a.fillRect(0, 0, d, S));
  }
  const W = !I && v && v.videoWidth > 0 ? v.videoWidth : 1920,
    ce = !I && v && v.videoHeight > 0 ? v.videoHeight : 1080,
    O = C ? Math.max(64, W * C.w) : W,
    V = C ? Math.max(64, ce * C.h) : ce,
    te = Math.min(d, S) / 1080,
    ne = g.padding * te,
    we = Math.max(100, d - ne * 2),
    J = Math.max(100, S - ne * 2),
    se = g.macosHeader ? Math.round(36 * te) : 0,
    Ve = O / Math.max(1, V),
    Re = Math.max(60, J - se),
    oe = we / Re;
  let De = we,
    fe = Re;
  Ve > oe ? (fe = we / Ve) : (De = Re * Ve);
  const ve = De,
    _e = fe + se,
    ye = (d - ve) / 2,
    $e = (S - _e) / 2,
    it = g.borderRadius * te,
    _ = Math.max(1, F.scale),
    re = Math.max(0, Math.min(1, F.focusX)),
    z = Math.max(0, Math.min(1, F.focusY));
  a.save();
  const Y = ye + re * ve,
    L = $e + z * _e,
    c = d / 2,
    y = S / 2,
    Z = Math.min(1, Math.max(0, (_ - 1) / 0.85)),
    le = c + (c - Y) * (_ - 1) * Z,
    pe = y + (y - L) * (_ - 1) * Z;
  if (
    (a.translate(le, pe),
    a.scale(_, _),
    a.translate(-c, -y),
    g.motionBlur &&
      Math.abs(F.scaleVel) > 0.35 &&
      (a.shadowColor = "rgba(99, 102, 241, 0.18)"),
    g.shadowIntensity > 0 && g.padding > 0)
  ) {
    a.save();
    const ie = (g.shadowIntensity / 100) * 0.68;
    ((a.shadowColor = `rgba(0, 0, 0, ${ie.toFixed(2)})`),
      (a.shadowBlur = (g.shadowIntensity * 0.9 + 18) * te),
      (a.shadowOffsetX = 0),
      (a.shadowOffsetY = (g.shadowIntensity * 0.28 + 10) * te),
      (a.fillStyle = "#090a0f"),
      a.beginPath(),
      a.roundRect(ye, $e, ve, _e, it),
      a.fill(),
      a.restore());
  }
  if (
    (a.save(),
    a.beginPath(),
    a.roundRect(ye, $e, ve, _e, it),
    a.clip(),
    g.macosHeader)
  ) {
    ((a.fillStyle = "#181a20"), a.fillRect(ye, $e, ve, se));
    const ie = $e + se / 2,
      st = Math.max(4, 6.2 * te);
    (["#ff5f56", "#ffbd2e", "#27c93f"].forEach((Le, Xe) => {
      ((a.fillStyle = Le),
        a.beginPath(),
        a.arc(ye + (20 + Xe * 20) * te, ie, st, 0, Math.PI * 2),
        a.fill());
    }),
      (a.strokeStyle = "rgba(255, 255, 255, 0.07)"),
      (a.lineWidth = 1),
      a.beginPath(),
      a.moveTo(ye, $e + se),
      a.lineTo(ye + ve, $e + se),
      a.stroke());
  }
  const xe = $e + se;
  if (I) (a.save(), a.translate(ye, xe), Qf(a, De, fe, $), a.restore());
  else {
    let ie = !1;
    if (v) {
      const st = C ? C.x * W : 0,
        qe = C ? C.y * ce : 0,
        Le = C ? C.w * W : W,
        Xe = C ? C.h * ce : ce;
      ie = Gf(a, v, st, qe, Le, Xe, ye, xe, De, fe);
    }
    ie || ((a.fillStyle = "#090a0f"), a.fillRect(ye, xe, De, fe));
  }
  const Te = Os(T, $),
    Fe = ye + (g.smoothCursorMove ? F.cursorX : Te.x) * De,
    Be = xe + (g.smoothCursorMove ? F.cursorY : Te.y) * fe;
  if (g.showClickRipple && Te.recentClickAgeMs !== null) {
    const ie = Math.min(1, Te.recentClickAgeMs / 520),
      st = (10 + ie * 44) * te,
      qe = (1 - ie) * 0.78,
      Le = ye + Te.clickX * De,
      Xe = xe + Te.clickY * fe;
    (a.save(),
      (a.strokeStyle = `rgba(99, 102, 241, ${qe.toFixed(3)})`),
      (a.lineWidth = 3.2 * te),
      a.beginPath(),
      a.arc(Le, Xe, st, 0, Math.PI * 2),
      a.stroke(),
      (a.fillStyle = `rgba(129, 140, 248, ${(qe * 0.28).toFixed(3)})`),
      a.beginPath(),
      a.arc(Le, Xe, st * 0.55, 0, Math.PI * 2),
      a.fill(),
      a.restore());
  }
  if (g.cursorScale > 0 && T.length > 0) {
    const ie = Te.isPressed ? 0.84 : 1,
      st = g.cursorScale * ie * te * 1.35;
    (a.save(),
      a.translate(Fe, Be),
      a.scale(st, st),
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
      (a.lineWidth = Math.max(1, 1.5 * te)),
      a.beginPath(),
      a.roundRect(ye, $e, ve, _e, it),
      a.stroke(),
      a.restore()),
    a.restore(),
    g.webcamEnabled && h && h.readyState >= 2)
  ) {
    const ie = g.webcamSize * te,
      st = g.webcamShrinkOnZoom ? F.webcamScale : 1,
      qe = ie * (g.webcamShape === "rounded" ? 1.28 : 1) * st,
      Le = ie * st,
      Xe = Math.max(28 * te, ne * 0.55);
    let Mt = d - qe - Xe,
      Pt = S - Le - Xe;
    if (
      (g.webcamCorner === "bottom-left"
        ? ((Mt = Xe), (Pt = S - Le - Xe))
        : g.webcamCorner === "top-right"
          ? ((Mt = d - qe - Xe), (Pt = Xe))
          : g.webcamCorner === "top-left" && ((Mt = Xe), (Pt = Xe)),
      a.save(),
      (a.shadowColor = "rgba(0, 0, 0, 0.55)"),
      (a.shadowBlur = 24 * te),
      (a.shadowOffsetY = 8 * te),
      a.beginPath(),
      g.webcamShape === "circle")
    )
      a.arc(Mt + qe / 2, Pt + Le / 2, Le / 2, 0, Math.PI * 2);
    else {
      const Pn = g.webcamShape === "rounded" ? 24 * te : 10 * te;
      a.roundRect(Mt, Pt, qe, Le, Pn);
    }
    ((a.fillStyle = "#000"), a.fill(), a.clip());
    const Pe = h.videoWidth || 640,
      on = h.videoHeight || 480,
      B = Pe / on,
      xt = qe / Le;
    let zt = 0,
      vn = 0,
      bn = Pe,
      Tn = on;
    if (
      (B > xt
        ? ((bn = on * xt), (zt = (Pe - bn) / 2))
        : ((Tn = Pe / xt), (vn = (on - Tn) / 2)),
      a.translate(Mt + qe, Pt),
      a.scale(-1, 1),
      a.drawImage(h, zt, vn, bn, Tn, 0, 0, qe, Le),
      a.restore(),
      a.save(),
      (a.strokeStyle = "rgba(255, 255, 255, 0.35)"),
      (a.lineWidth = 2.2 * te),
      a.beginPath(),
      g.webcamShape === "circle")
    )
      a.arc(Mt + qe / 2, Pt + Le / 2, Le / 2, 0, Math.PI * 2);
    else {
      const Pn = g.webcamShape === "rounded" ? 24 * te : 10 * te;
      a.roundRect(Mt, Pt, qe, Le, Pn);
    }
    (a.stroke(), a.restore());
  }
  return (
    a.restore(),
    {
      canvasW: d,
      canvasH: S,
      frameX: ye,
      frameY: $e + se,
      frameW: De,
      frameH: fe,
      scale: _,
      focusX: re,
      focusY: z,
    }
  );
}
const Zf = ({
    duration: u,
    currentTime: a,
    trimStart: d,
    trimEnd: S,
    isPlaying: v,
    clipSegments: h,
    selectedClipId: I,
    zoomSegments: $,
    selectedSegmentId: g,
    mouseEvents: F,
    onSeek: T,
    onTogglePlay: C,
    onTrimChange: R,
    onSelectClip: W,
    onSplitClipAtPlayhead: ce,
    onUpdateClip: O,
    onDeleteOrRestoreClip: V,
    onResetClips: te,
    onSelectSegment: ne,
    onAddSegment: we,
    onUpdateSegment: J,
    onDeleteSegment: se,
    onRegenerateAutoZoom: Ve,
  }) => {
    const Re = M.useRef(null),
      [oe, De] = M.useState(null),
      fe = Math.max(0.5, u),
      ve = $.find((_) => _.id === g) || null,
      _e = h.find((_) => _.id === I) || null,
      ye = M.useMemo(() => F.filter((_) => _.type === "down"), [F]),
      $e = M.useCallback(
        (_) => {
          if (!Re.current) return 0;
          const re = Re.current.getBoundingClientRect(),
            z = Math.max(0, Math.min(1, (_ - re.left) / Math.max(1, re.width)));
          return Number((z * fe).toFixed(2));
        },
        [fe],
      );
    M.useEffect(() => {
      if (!oe) return;
      const _ = (z) => {
          if (!Re.current) return;
          const Y = Re.current.getBoundingClientRect(),
            L = ((z.clientX - oe.initialX) / Math.max(1, Y.width)) * fe;
          if (oe.type === "playhead") T($e(z.clientX));
          else if (oe.type === "trim-left") {
            const c = Math.max(0, Math.min(S - 0.5, oe.initialStart + L));
            R(Number(c.toFixed(2)), S);
          } else if (oe.type === "trim-right") {
            const c = Math.min(fe, Math.max(d + 0.5, oe.initialEnd + L));
            R(d, Number(c.toFixed(2)));
          } else if (oe.segId) {
            const c = oe.initialEnd - oe.initialStart;
            if (oe.type === "seg-move") {
              const y = Math.max(0, Math.min(fe - c, oe.initialStart + L));
              J(oe.segId, {
                startTime: Number(y.toFixed(2)),
                endTime: Number((y + c).toFixed(2)),
              });
            } else if (oe.type === "seg-left") {
              const y = Math.max(
                0,
                Math.min(oe.initialEnd - 0.4, oe.initialStart + L),
              );
              J(oe.segId, { startTime: Number(y.toFixed(2)) });
            } else if (oe.type === "seg-right") {
              const y = Math.min(
                fe,
                Math.max(oe.initialStart + 0.4, oe.initialEnd + L),
              );
              J(oe.segId, { endTime: Number(y.toFixed(2)) });
            }
          }
        },
        re = () => De(null);
      return (
        window.addEventListener("mousemove", _),
        window.addEventListener("mouseup", re),
        () => {
          (window.removeEventListener("mousemove", _),
            window.removeEventListener("mouseup", re));
        }
      );
    }, [oe, fe, d, S, $e, T, R, J]);
    const it = (_) => {
      const re = Math.floor(_ / 60),
        z = (_ % 60).toFixed(1).padStart(4, "0");
      return `${re}:${z}`;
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
                  onClick: C,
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
                      children: it(a),
                    }),
                    s.jsx("span", {
                      className: "text-zinc-500 mx-1",
                      children: "/",
                    }),
                    s.jsx("span", { children: it(fe) }),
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
                    onClick: te,
                    className:
                      "flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#191c24] hover:bg-[#222733] border border-[#2a3040] text-[11px] text-zinc-400 hover:text-zinc-200 transition",
                    title: "合并还原所有切分片段",
                    children: [s.jsx(Uf, { className: "w-3 h-3" }), "还原切分"],
                  }),
              ],
            }),
            _e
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
                        _e.startTime.toFixed(1),
                        "s -",
                        " ",
                        _e.endTime.toFixed(1),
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
                            onClick: () => O(_e.id, { speed: _ }),
                            className: `px-1.5 py-0.5 rounded text-[11px] font-mono transition ${_e.speed === _ ? "bg-emerald-600 text-white font-semibold" : "text-zinc-400 hover:text-zinc-200"}`,
                            children: [_, "x"],
                          },
                          _,
                        ),
                      ),
                    }),
                    s.jsxs("button", {
                      onClick: () => V(_e.id),
                      className: `px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 transition ${_e.deleted ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30"}`,
                      title: "删除该切分片段后，播放与导出会自动跳过这段时间",
                      children: [
                        s.jsx(pc, { className: "w-3 h-3" }),
                        _e.deleted ? "恢复此片段" : "跳过/删除此片段",
                      ],
                    }),
                  ],
                })
              : ve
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
                          ve.startTime.toFixed(1),
                          "s -",
                          " ",
                          ve.endTime.toFixed(1),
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
                            value: ve.scale,
                            onChange: (_) =>
                              J(ve.id, { scale: parseFloat(_.target.value) }),
                            className: "w-20 accent-indigo-500 cursor-pointer",
                          }),
                          s.jsxs("span", {
                            className: "font-mono text-indigo-300 w-9",
                            children: [ve.scale.toFixed(1), "x"],
                          }),
                        ],
                      }),
                      s.jsxs("div", {
                        className:
                          "flex items-center gap-1 bg-[#12151c] p-0.5 rounded border border-[#272c3a]",
                        children: [
                          s.jsx("button", {
                            onClick: () => J(ve.id, { mode: "follow-cursor" }),
                            className: `px-2 py-0.5 rounded text-[11px] transition ${ve.mode === "follow-cursor" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                            children: "跟随光标",
                          }),
                          s.jsxs("button", {
                            onClick: () => J(ve.id, { mode: "manual" }),
                            className: `px-2 py-0.5 rounded text-[11px] transition flex items-center gap-1 ${ve.mode === "manual" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                            title: "点击上方预览画面可直接指定固定缩放焦点",
                            children: [
                              s.jsx(jc, { className: "w-3 h-3" }),
                              "固定焦点",
                            ],
                          }),
                        ],
                      }),
                      s.jsx("button", {
                        onClick: () => se(ve.id),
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
                  onClick: Ve,
                  className:
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-xs font-medium text-indigo-300 transition",
                  title: "根据录制的鼠标点击事件重新自动生成平滑缩放块",
                  children: [
                    s.jsx(Ws, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "智能缩放",
                  ],
                }),
              ],
            }),
          ],
        }),
        s.jsxs("div", {
          ref: Re,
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
              children: Array.from({ length: 11 }).map((_, re) => {
                const z = re * 10,
                  Y = ((fe * re) / 10).toFixed(1);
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
                      s.jsxs("span", { className: "ml-1", children: [Y, "s"] }),
                    ],
                  },
                  re,
                );
              }),
            }),
            s.jsxs("div", {
              className:
                "relative h-12 my-1 mx-0 flex items-center bg-[#10131b]",
              children: [
                h.map((_, re) => {
                  const z = (_.startTime / fe) * 100,
                    Y = Math.max(0.8, ((_.endTime - _.startTime) / fe) * 100),
                    L = _.id === I;
                  return s.jsxs(
                    "div",
                    {
                      "data-stop-track": "true",
                      onClick: (c) => {
                        (c.stopPropagation(), ne(null), W(_.id));
                      },
                      style: { left: `${z}%`, width: `${Y}%` },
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
                                re + 1,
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
                ye.map((_, re) => {
                  const z = Math.max(0, Math.min(100, (_.t / 1e3 / fe) * 100));
                  return s.jsx(
                    "div",
                    {
                      style: { left: `${z}%` },
                      title: `鼠标点击 @ ${(_.t / 1e3).toFixed(2)}s`,
                      className:
                        "absolute top-1.5 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24] pointer-events-none z-20",
                    },
                    re,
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
                        initialEnd: S,
                      }));
                  },
                  style: { left: `${(d / fe) * 100}%` },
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
                        initialEnd: S,
                      }));
                  },
                  style: { left: `calc(${(S / fe) * 100}% - 8px)` },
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
                  const re = (_.startTime / fe) * 100,
                    z = Math.max(1.5, ((_.endTime - _.startTime) / fe) * 100),
                    Y = _.id === g;
                  return s.jsxs(
                    "div",
                    {
                      "data-stop-track": "true",
                      onMouseDown: (L) => {
                        (L.stopPropagation(),
                          W(null),
                          ne(_.id),
                          De({
                            type: "seg-move",
                            segId: _.id,
                            initialX: L.clientX,
                            initialStart: _.startTime,
                            initialEnd: _.endTime,
                          }));
                      },
                      style: { left: `${re}%`, width: `${z}%` },
                      className: `absolute top-1.5 bottom-1.5 rounded-lg border transition flex items-center justify-between px-2 cursor-grab active:cursor-grabbing ${Y ? "bg-indigo-600/45 border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.35)] z-10" : "bg-indigo-500/25 border-indigo-500/50 hover:bg-indigo-500/35"}`,
                      children: [
                        s.jsx("div", {
                          "data-stop-track": "true",
                          onMouseDown: (L) => {
                            (L.stopPropagation(),
                              W(null),
                              ne(_.id),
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
                              ne(_.id),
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
              style: { left: `${(a / fe) * 100}%` },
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
    onToggleWebcamDevice: S,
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
                s.jsx(Ws, { className: "w-3.5 h-3.5 text-indigo-400" }),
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
                    s.jsx(Mc, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "摄像头画中画 (Webcam PiP)",
                  ],
                }),
                s.jsx("button", {
                  onClick: S,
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
    error: S,
    micEnabled: v,
    webcamEnabled: h,
    onRefresh: I,
    onToggleMic: $,
    onToggleWebcam: g,
    onSelectSourceAndRecord: F,
    onBrowserFallbackRecord: T,
    onClose: C,
  }) => {
    const [R, W] = M.useState("screen");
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
                      s.jsx(Cf, {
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
                onClick: C,
                className:
                  "p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-[#1f2430] transition",
                children: s.jsx(Hs, { className: "w-4 h-4" }),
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
                      s.jsx(Mc, { className: "w-3.5 h-3.5" }),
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
              S &&
                s.jsxs("div", {
                  className:
                    "mb-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start justify-between gap-4",
                  children: [
                    s.jsxs("div", {
                      className: "flex items-start gap-2.5",
                      children: [
                        s.jsx(Wf, {
                          className: "w-4 h-4 text-amber-400 shrink-0 mt-0.5",
                        }),
                        s.jsxs("div", {
                          children: [
                            s.jsxs("div", {
                              className: "font-semibold mb-1",
                              children: ["提示：", S],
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
    const [u, a] = M.useState("display"),
      [d, S] = M.useState(!1),
      [v, h] = M.useState(!1),
      [I, $] = M.useState(!1),
      [g, F] = M.useState([]),
      [T, C] = M.useState(""),
      [R, W] = M.useState(null),
      [ce, O] = M.useState(!1),
      [V, te] = M.useState(!1),
      [ne, we] = M.useState(!1),
      [J, se] = M.useState(!1),
      [Ve, Re] = M.useState(0),
      [oe, De] = M.useState(0);
    M.useEffect(() => {
      ((document.body.style.background = "transparent"),
        (document.documentElement.style.background = "transparent"));
    }, []);
    const fe = M.useCallback(async () => {
      var y;
      if (!((y = window.studioAPI) != null && y.getSources)) return;
      const c = await window.studioAPI.getSources();
      if (Array.isArray(c)) {
        F(c);
        const Z = c.find((le) => le.isScreen);
        Z && !T && C(Z.id);
      }
    }, [T]);
    (M.useEffect(() => {
      fe();
    }, [fe]),
      M.useEffect(() => {
        var c;
        if ((c = window.studioAPI) != null && c.onAreaSelected)
          return window.studioAPI.onAreaSelected((y) => {
            y && W(y);
          });
      }, []),
      M.useEffect(() => {
        var c;
        if ((c = window.studioAPI) != null && c.onMouseEvent)
          return window.studioAPI.onMouseEvent((y) => {
            y.type === "down" && De((Z) => Z + 1);
          });
      }, []),
      M.useEffect(() => {
        if (!J) {
          Re(0);
          return;
        }
        const c = window.setInterval(() => Re((y) => y + 1), 1e3);
        return () => clearInterval(c);
      }, [J]),
      M.useEffect(() => {
        var y;
        const c = !J && (ce || V || ne);
        (y = window.studioAPI) == null || y.setHudExpanded(c);
      }, [J, ce, V, ne]));
    const ve = async (c) => {
        var y, Z, le;
        if ((a(c), O(!1), te(!1), we(!1), c === "display")) {
          (W(null),
            await ((y = window.studioAPI) == null ? void 0 : y.clearMask()));
          const pe = g.find((xe) => xe.isScreen);
          pe && C(pe.id);
        } else
          c === "window"
            ? (W(null),
              await ((Z = window.studioAPI) == null ? void 0 : Z.clearMask()),
              await fe(),
              O(!0))
            : c === "area"
              ? await ((le = window.studioAPI) == null
                  ? void 0
                  : le.openAreaSelector(null))
              : c === "device" && te(!0);
      },
      _e = async () => {
        var le;
        (O(!1), te(!1), we(!1), De(0), se(!0));
        const c = g.find((pe) => pe.isScreen),
          y =
            u === "window" && T
              ? g.find((pe) => pe.id === T) || c
              : c || g.find((pe) => pe.id === T),
          Z = (y == null ? void 0 : y.id) || T;
        await ((le = window.studioAPI) == null
          ? void 0
          : le.hudStartRecord({
              mode: u,
              sourceId: Z,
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
      ye = async () => {
        var c, y;
        (se(!1),
          await ((c = window.studioAPI) == null ? void 0 : c.clearMask()),
          await ((y = window.studioAPI) == null ? void 0 : y.hudStopRecord()));
      },
      $e = g.filter((c) => !c.isScreen),
      it =
        ((L = $e.find((c) => c.id === T)) == null ? void 0 : L.name) ||
        "选择窗口",
      _ = (c) => {
        const y = Math.floor(c / 60)
            .toString()
            .padStart(2, "0"),
          Z = (c % 60).toString().padStart(2, "0");
        return `${y}:${Z}`;
      },
      re = M.useRef({ active: !1, moved: !1, lastScreenX: 0, lastScreenY: 0 });
    M.useEffect(() => {
      const c = (Z) => {
          var xe;
          if (!re.current.active) return;
          const le = Z.screenX - re.current.lastScreenX,
            pe = Z.screenY - re.current.lastScreenY;
          (Math.abs(le) > 1 || Math.abs(pe) > 1) &&
            ((re.current.moved = !0),
            (re.current.lastScreenX = Z.screenX),
            (re.current.lastScreenY = Z.screenY),
            (xe = window.studioAPI) == null || xe.moveHud(le, pe));
        },
        y = () => {
          re.current.active = !1;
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
          (re.current = {
            active: !0,
            moved: !1,
            lastScreenX: c.screenX,
            lastScreenY: c.screenY,
          });
      },
      Y = (c) => {
        re.current.moved &&
          (c.stopPropagation(), c.preventDefault(), (re.current.moved = !1));
      };
    return J
      ? s.jsx("div", {
          className:
            "w-screen h-screen flex items-end justify-center select-none bg-transparent overflow-hidden",
          children: s.jsxs("div", {
            onMouseDown: z,
            onClickCapture: Y,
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
                    children: _(Ve),
                  }),
                  s.jsxs("span", {
                    className:
                      "text-xs text-zinc-300 flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg",
                    children: [
                      s.jsx(Pf, { className: "w-3.5 h-3.5 text-amber-400" }),
                      "已捕获 ",
                      oe,
                      " 次点击自动缩放",
                    ],
                  }),
                ],
              }),
              s.jsx("div", {
                className: "flex items-center gap-2.5 app-no-drag",
                children: s.jsxs("button", {
                  onClick: ye,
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
                              (C(c.id), O(!1));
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
                          (te(!1),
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
            ne &&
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
                          s.jsx(Cc, { className: "w-3.5 h-3.5" }),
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
              onClickCapture: Y,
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
                  children: s.jsx(Hs, { className: "w-4 h-4 stroke-[2.8]" }),
                }),
                s.jsx("div", { className: "h-8 w-px bg-white/15 shrink-0" }),
                s.jsxs("div", {
                  className: "flex items-center gap-1 app-no-drag shrink-0",
                  children: [
                    s.jsxs("button", {
                      onClick: () => ve("display"),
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
                      onClick: () => ve("window"),
                      title: u === "window" ? it : "选择单个应用窗口录制",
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
                      onClick: () => ve("area"),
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
                      onClick: () => ve("device"),
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "device" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(Hf, { className: "w-4 h-4 stroke-[2]" }),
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
                      onClick: () => S((c) => !c),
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
                      onClick: _e,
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
    const u = M.useMemo(() => {
        const g = window.location.hash || "",
          F = g.indexOf("?"),
          T = window.innerWidth || 1470,
          C = window.innerHeight || 956;
        if (F !== -1) {
          const ce = new URLSearchParams(g.slice(F + 1)),
            O = Number(ce.get("w")) || 800,
            V = Number(ce.get("h")) || 600;
          return {
            x: Math.round((T - O) / 2),
            y: Math.round((C - V) / 2),
            w: O,
            h: V,
          };
        }
        const R = Math.round(T * 0.56),
          W = Math.round(C * 0.58);
        return {
          x: Math.round((T - R) / 2),
          y: Math.round((C - W) / 2),
          w: R,
          h: W,
        };
      }, []),
      [a, d] = M.useState(u),
      [S, v] = M.useState(null),
      h = M.useRef({ mouseX: 0, mouseY: 0, x: 0, y: 0, w: 0, h: 0 });
    M.useEffect(() => {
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
        var C;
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
        (C = window.studioAPI) == null || C.confirmArea(T);
      },
      $ = () => {
        var g;
        (g = window.studioAPI) == null || g.confirmArea(null);
      };
    return (
      M.useEffect(() => {
        if (!S) return;
        const g = (T) => {
            const C = T.clientX - h.current.mouseX,
              R = T.clientY - h.current.mouseY,
              W = window.innerWidth,
              ce = window.innerHeight;
            if (S === "draw") {
              const O = Math.min(h.current.mouseX, T.clientX),
                V = Math.min(h.current.mouseY, T.clientY),
                te = Math.max(120, Math.abs(T.clientX - h.current.mouseX)),
                ne = Math.max(90, Math.abs(T.clientY - h.current.mouseY));
              d({ x: O, y: V, w: te, h: ne });
            } else if (S === "move") {
              const O = Math.max(0, Math.min(W - h.current.w, h.current.x + C)),
                V = Math.max(0, Math.min(ce - h.current.h, h.current.y + R));
              d((te) => ({ ...te, x: O, y: V }));
            } else if (S === "se") {
              const O = Math.max(
                  140,
                  Math.min(W - h.current.x, h.current.w + C),
                ),
                V = Math.max(100, Math.min(ce - h.current.y, h.current.h + R));
              d((te) => ({ ...te, w: O, h: V }));
            } else if (S === "nw") {
              const O = Math.max(
                  0,
                  Math.min(h.current.x + h.current.w - 140, h.current.x + C),
                ),
                V = Math.max(
                  0,
                  Math.min(h.current.y + h.current.h - 100, h.current.y + R),
                ),
                te = h.current.w - (O - h.current.x),
                ne = h.current.h - (V - h.current.y);
              d({ x: O, y: V, w: te, h: ne });
            } else if (S === "ne") {
              const O = Math.max(
                  0,
                  Math.min(h.current.y + h.current.h - 100, h.current.y + R),
                ),
                V = Math.max(140, Math.min(W - h.current.x, h.current.w + C)),
                te = h.current.h - (O - h.current.y);
              d((ne) => ({ ...ne, y: O, w: V, h: te }));
            } else if (S === "sw") {
              const O = Math.max(
                  0,
                  Math.min(h.current.x + h.current.w - 140, h.current.x + C),
                ),
                V = h.current.w - (O - h.current.x),
                te = Math.max(100, Math.min(ce - h.current.y, h.current.h + R));
              d((ne) => ({ ...ne, x: O, w: V, h: te }));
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
      }, [S]),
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
                      s.jsx(Cc, { className: "w-3.5 h-3.5" }),
                      "确认区域",
                    ],
                  }),
                  s.jsx("button", {
                    onClick: $,
                    className:
                      "p-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 transition",
                    title: "取消 (Esc)",
                    children: s.jsx(Hs, { className: "w-3.5 h-3.5" }),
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
    M.useEffect(() => {
      ((document.body.style.background = "transparent"),
        (document.documentElement.style.background = "transparent"));
    }, []);
    const u = M.useMemo(() => {
      const a = window.location.hash || "",
        d = a.indexOf("?"),
        S = d !== -1 ? new URLSearchParams(a.slice(d + 1)) : null,
        v = Number((S == null ? void 0 : S.get("x")) ?? 0.15),
        h = Number((S == null ? void 0 : S.get("y")) ?? 0.15),
        I = Number((S == null ? void 0 : S.get("w")) ?? 0.7),
        $ = Number((S == null ? void 0 : S.get("h")) ?? 0.7);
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
  var S;
  const u = !!((S = window.studioAPI) != null && S.isDesktopApp),
    [a, d] = M.useState(() => window.location.hash || "#studio");
  if (
    (M.useEffect(() => {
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
  var dl, fl, pl, ml, Ql, Kl, nt, Gl;
  const u = M.useMemo(() => hc(), []),
    [a, d] = M.useState(rp),
    [S, v] = M.useState(!0),
    [h, I] = M.useState(null),
    [$, g] = M.useState(null),
    F = M.useRef(null);
  F.current = $;
  const [T, C] = M.useState(u.duration),
    [R, W] = M.useState(0),
    [ce, O] = M.useState(0),
    [V, te] = M.useState(u.duration),
    [ne, we] = M.useState(!0),
    [J, se] = M.useState(() => [
      { id: "clip-initial", startTime: 0, endTime: u.duration, speed: 1 },
    ]),
    [Ve, Re] = M.useState(null),
    [oe, De] = M.useState(u.mouseEvents),
    [fe, ve] = M.useState(u.zoomSegments),
    [_e, ye] = M.useState(
      ((dl = u.zoomSegments[0]) == null ? void 0 : dl.id) || null,
    ),
    [$e, it] = M.useState(!1),
    [_, re] = M.useState([]),
    [z, Y] = M.useState(!1),
    [L, c] = M.useState(null),
    [y, Z] = M.useState(!1),
    [le, pe] = M.useState(!1),
    [xe, Te] = M.useState(0),
    [Fe, Be] = M.useState(0),
    [ie, st] = M.useState(!1),
    [qe, Le] = M.useState(0),
    [Xe, Mt] = M.useState({
      hasNativeTracker: !!((fl = window.studioAPI) != null && fl.isDesktopApp),
      desktopAppInstalled: !!(
        (pl = window.studioAPI) != null && pl.isDesktopApp
      ),
    }),
    [Pt, Pe] = M.useState(
      "已加载交互演示工程 — 可直接播放体验弹簧缩放，或点击左上角「新录制」捕获真实屏幕与全局鼠标点击",
    ),
    on = M.useRef(null),
    B = M.useRef(null),
    xt = M.useRef(null),
    zt = M.useRef(null),
    vn = M.useRef(null),
    bn = M.useRef([]),
    Tn = M.useRef([]),
    Pn = M.useRef(0),
    vr = M.useRef(0),
    Yn = M.useRef(void 0),
    sn = M.useRef(!1),
    yr = M.useRef(null),
    Fn = M.useRef(null),
    zn = M.useRef(null),
    Qn = M.useRef(null),
    an = M.useRef(yc()),
    sl = M.useRef(null),
    At = M.useRef(0);
  At.current = R;
  const Rt = M.useRef(ne);
  Rt.current = ne;
  const Ke = M.useRef(0),
    me = M.useRef(null),
    un = M.useRef(0),
    Rn = M.useRef(!1),
    yn = M.useRef(0),
    xn = M.useCallback((N) => {
      d((j) => ({ ...j, ...N }));
    }, []),
    Kn = M.useCallback(async () => {
      if (zt.current) {
        (zt.current.getTracks().forEach((N) => N.stop()),
          (zt.current = null),
          xt.current && (xt.current.srcObject = null),
          xn({ webcamEnabled: !1 }));
        return;
      }
      try {
        const N = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: !1,
        });
        ((zt.current = N),
          xt.current && ((xt.current.srcObject = N), await xt.current.play()),
          xn({ webcamEnabled: !0 }));
      } catch (N) {
        Pe(
          `摄像头开启失败: ${(N == null ? void 0 : N.message) || "请检查权限"}`,
        );
      }
    }, [xn]);
  (M.useEffect(() => {
    var A, de;
    ((A = window.studioAPI) != null && A.isDesktopApp) ||
      fetch("../api/info")
        .then((H) => (H.ok ? H.json() : null))
        .then((H) => {
          H &&
            typeof H == "object" &&
            Mt({
              hasNativeTracker: !!H.hasNativeTracker,
              desktopAppInstalled: !!H.desktopAppInstalled,
            });
        })
        .catch(() => {});
    const N =
        (de = window.studioAPI) != null && de.onMouseEvent
          ? window.studioAPI.onMouseEvent((H) => {
              H.type === "down" && Be((Ne) => Ne + 1);
            })
          : void 0,
      j = () => {
        var H;
        sn.current &&
          ((H = window.studioAPI) != null && H.stopMouseTracker
            ? window.studioAPI.stopMouseTracker().catch(() => {})
            : fetch("../api/tracker/stop", {
                method: "POST",
                keepalive: !0,
              }).catch(() => {}));
      };
    return (
      window.addEventListener("beforeunload", j),
      () => {
        var H;
        (N == null || N(),
          window.removeEventListener("beforeunload", j),
          j(),
          (H = Fn.current) == null || H.abort());
      }
    );
  }, []),
    M.useEffect(() => {
      if (!le) {
        Te(0);
        return;
      }
      const N = window.setInterval(() => {
        Te((j) => j + 1);
      }, 1e3);
      return () => clearInterval(N);
    }, [le]));
  const _r = M.useCallback(() => {
      const N = Number(At.current.toFixed(2)),
        j = J.find((H) => N > H.startTime + 0.25 && N < H.endTime - 0.25);
      if (!j) {
        Pe(
          "请先将红色播放指针移动到片段中间位置（距离边缘大于 0.25 秒）再执行切分",
        );
        return;
      }
      const A = { ...j, endTime: N },
        de = {
          id: `clip-${Date.now()}-${Math.round(N * 100)}`,
          startTime: N,
          endTime: j.endTime,
          speed: j.speed,
          deleted: j.deleted,
        };
      (se((H) =>
        H.flatMap((Ne) => (Ne.id === j.id ? [A, de] : [Ne])).sort(
          (Ne, ge) => Ne.startTime - ge.startTime,
        ),
      ),
        ye(null),
        Re(de.id),
        Pe(
          `已在 ${N.toFixed(2)}s 处切分视频！现在可在下方工具栏为切出的片段单独设置 0.5x~4x 倍速或跳过该段`,
        ));
    }, [J]),
    Ul = M.useCallback((N, j) => {
      se((A) => A.map((de) => (de.id === N ? { ...de, ...j } : de)));
    }, []),
    Vl = M.useCallback((N) => {
      se((j) => j.map((A) => (A.id === N ? { ...A, deleted: !A.deleted } : A)));
    }, []),
    Bl = M.useCallback(() => {
      (se([
        { id: `clip-reset-${Date.now()}`, startTime: 0, endTime: T, speed: 1 },
      ]),
        Re(null),
        Pe("已合并还原所有切分片段"));
    }, [T]);
  (M.useEffect(() => {
    const N = (j) => {
      var A;
      ["INPUT", "TEXTAREA"].includes(
        (A = j.target) == null ? void 0 : A.tagName,
      ) ||
        (j.code === "Space"
          ? (j.preventDefault(),
            we((de) => {
              const H = !de;
              return (
                (Rt.current = H),
                !S &&
                  B.current &&
                  (H ? B.current.play().catch(() => {}) : B.current.pause()),
                H
              );
            }))
          : j.code === "KeyS" && !j.metaKey && !j.ctrlKey
            ? (j.preventDefault(), _r())
            : (j.code === "Backspace" || j.code === "Delete") &&
              _e &&
              (ve((de) => de.filter((H) => H.id !== _e)), ye(null)));
    };
    return (
      window.addEventListener("keydown", N),
      () => window.removeEventListener("keydown", N)
    );
  }, [_e, _r, S]),
    M.useEffect(() => {
      let N = 0,
        j = 0,
        A = !1,
        de = performance.now(),
        H = de,
        Ne = typeof un < "u" && un ? un.current : 0,
        ge = null,
        Ce = 0,
        ze = !1,
        Se = null;
      const Je = (X) => {
          ((Ne = Math.max(0, X)), typeof un < "u" && un && (un.current = Ne));
        },
        Ot = (X) => {
          typeof Rn < "u" && Rn && (Rn.current = X);
        },
        K = yn ? ++yn.current : 1,
        Me = () => A || (yn ? yn.current !== K : !1),
        at = Ds(J, ce, V, a.playbackSpeed),
        je = (X, He, rt, Ue) => {
          Se && (Se(), (Se = null));
          try {
            X.paused || X.pause();
          } catch {}
          ((ge = He), (Ce = Ue), (ze = !1), Ot(!0));
          let Ct = 0;
          const Qe = () => {
              if (Me() || ge !== He) return;
              const _t = X.requestVideoFrameCallback;
              if (typeof _t == "function")
                try {
                  ((Ct = _t.call(X, () => {
                    ge === He && (ze = !0);
                  })),
                    window.setTimeout(() => {
                      ge === He && !X.seeking && X.readyState >= 2 && (ze = !0);
                    }, 28));
                  return;
                } catch {}
              ze = !0;
            },
            ke = () => {
              ge === He && !ie && (ze = !0);
            };
          (X.addEventListener("seeked", Qe, { once: !0 }),
            X.addEventListener("error", ke, { once: !0 }),
            (Se = () => {
              (X.removeEventListener("seeked", Qe),
                X.removeEventListener("error", ke));
              const _t = X.cancelVideoFrameCallback;
              if (Ct && typeof _t == "function")
                try {
                  _t.call(X, Ct);
                } catch {}
            }));
          try {
            (Math.abs(X.playbackRate - rt) > 0.01 && (X.playbackRate = rt),
              (X.currentTime = He));
          } catch {
            ie || (ze = !0);
          }
        },
        Ye = (X) => {
          if (Me()) return;
          const He = (X - de) / 1e3,
            rt = Math.min(0.05, Math.max(0.004, He > 0 ? He : 0.016));
          de = X;
          let Ue = At.current;
          if (((typeof Rt < "u" ? Rt.current : ne) || ie) && !le) {
            const Ie = !S && B.current ? B.current : null;
            if (Ie && ge !== null) {
              const Bt = X - Ce,
                lt =
                  ze &&
                  !Ie.seeking &&
                  Ie.readyState >= 2 &&
                  Math.abs(Ie.currentTime - ge) < 0.25;
              if (!(ie ? lt : lt || Bt >= 800)) {
                ie &&
                  (me == null ? void 0 : me.current) !== null &&
                  (me == null ? void 0 : me.current) !== void 0 &&
                  Je(X - me.current - (Ke ? Ke.current : 0) * 1e3);
                return;
              }
              (Se && (Se(), (Se = null)),
                ie &&
                  (me == null ? void 0 : me.current) !== null &&
                  (me == null ? void 0 : me.current) !== void 0 &&
                  Je(X - me.current - (Ke ? Ke.current : 0) * 1e3),
                (ge = null),
                (ze = !1),
                Ot(!1),
                Ie.paused && Ie.play().catch(() => {}));
            }
            if (ie && Ie && (Ie.seeking || Ie.readyState < 2)) {
              (me == null ? void 0 : me.current) !== null &&
                (me == null ? void 0 : me.current) !== void 0 &&
                Je(X - me.current - (Ke ? Ke.current : 0) * 1e3);
              return;
            }
            const Wt = Zo(at, Ke ? Ke.current : 0);
            if (
              Ie &&
              Wt.slice &&
              Ie.currentTime >= Wt.slice.sourceEnd - 0.025
            ) {
              const Bt = Wt.sliceIndex + 1;
              if (Bt < at.slices.length) {
                const lt = at.slices[Bt];
                if (
                  (Ke && (Ke.current = lt.outputStart),
                  ie &&
                    (me == null ? void 0 : me.current) !== null &&
                    (me == null ? void 0 : me.current) !== void 0 &&
                    Je(X - me.current - lt.outputStart * 1e3),
                  (Ue = lt.sourceStart),
                  (At.current = Ue),
                  W(Ue),
                  Math.abs(lt.sourceStart - Wt.slice.sourceEnd) > 0.04)
                ) {
                  je(Ie, lt.sourceStart, lt.effectiveSpeed, X);
                  return;
                } else
                  Math.abs(Ie.playbackRate - lt.effectiveSpeed) > 0.01 &&
                    (Ie.playbackRate = lt.effectiveSpeed);
              }
            }
            let gt,
              hl = !1,
              Fr = !1;
            if (
              ie &&
              (me == null ? void 0 : me.current) !== null &&
              (me == null ? void 0 : me.current) !== void 0
            )
              ((gt = Math.max(0, (X - me.current - Ne) / 1e3)),
                gt >= at.totalOutputDuration &&
                  ((gt = at.totalOutputDuration), (Fr = !0)));
            else {
              const Bt =
                  Ie && Number.isFinite(Ie.currentTime) && J.length <= 1
                    ? Ie.currentTime
                    : Ue,
                lt = Kf(at, Bt, rt, !ie);
              ((gt = lt.outputTime), (hl = lt.discontinuity), (Fr = lt.ended));
            }
            const er = Zo(at, Ke ? Ke.current : 0),
              en = Zo(at, gt),
              ni = hl || er.sliceIndex !== en.sliceIndex,
              tr =
                hl ||
                (ni &&
                  er.slice &&
                  en.slice &&
                  Math.abs(en.slice.sourceStart - er.slice.sourceEnd) > 0.04);
            if (
              (tr && en.slice
                ? ((gt = en.slice.outputStart),
                  (Ue = en.slice.sourceStart),
                  ie &&
                    (me == null ? void 0 : me.current) !== null &&
                    (me == null ? void 0 : me.current) !== void 0 &&
                    Je(X - me.current - gt * 1e3))
                : (Ue = en.sourceTime),
              Ke && (Ke.current = gt),
              Ie && !Me())
            ) {
              const Bt = a.preservePitch ?? !0;
              ("preservesPitch" in Ie && (Ie.preservesPitch = Bt),
                Math.abs(Ie.playbackRate - en.effectiveSpeed) > 0.01 &&
                  (Ie.playbackRate = en.effectiveSpeed));
              const lt = ie ? 0.3 : 0.15;
              if (tr || (!Ie.seeking && Math.abs(Ie.currentTime - Ue) > lt)) {
                ((At.current = Ue), W(Ue), je(Ie, Ue, en.effectiveSpeed, X));
                return;
              } else
                Ie.paused && !Fr && !Ie.seeking && Ie.play().catch(() => {});
            }
            ((At.current = Ue), W(Ue));
          }
          const Qe =
              fe.find((Ie) => Ue >= Ie.startTime && Ue <= Ie.endTime) || null,
            ke = Os(oe, Ue),
            _t = Qe ? Qe.scale : 1,
            dt = Qe ? (Qe.mode === "follow-cursor" ? ke.x : Qe.targetX) : 0.5,
            wt = Qe ? (Qe.mode === "follow-cursor" ? ke.y : Qe.targetY) : 0.5,
            { stiffness: Ae, damping: Ge } = As[a.springPreset],
            pt = an.current,
            Vt = ol(pt.scale, pt.scaleVel, _t, Ae, Ge, rt),
            Jt = ol(pt.focusX, pt.focusXVel, dt, Ae, Ge, rt),
            jt = ol(pt.focusY, pt.focusYVel, wt, Ae, Ge, rt),
            wn = ol(pt.cursorX, pt.cursorXVel, ke.x, 380, 34, rt),
            kn = ol(pt.cursorY, pt.cursorYVel, ke.y, 380, 34, rt),
            xr = Qe && a.webcamShrinkOnZoom ? 0.76 : 1,
            Jn = ol(pt.webcamScale, pt.webcamScaleVel, xr, Ae, Ge, rt);
          an.current = {
            scale: Vt.value,
            scaleVel: Vt.velocity,
            focusX: Jt.value,
            focusXVel: Jt.velocity,
            focusY: jt.value,
            focusYVel: jt.velocity,
            cursorX: wn.value,
            cursorXVel: wn.velocity,
            cursorY: kn.value,
            cursorYVel: kn.velocity,
            webcamScale: Jn.value,
            webcamScaleVel: Jn.velocity,
          };
          const Et = on.current;
          if (Et && !Me()) {
            const Ie = Et.getContext("2d");
            if (Ie) {
              const Wt = B.current,
                gt = xc(
                  a.aspectRatio,
                  (Wt == null ? void 0 : Wt.videoWidth) || 1920,
                  (Wt == null ? void 0 : Wt.videoHeight) || 1080,
                );
              ((Et.width !== gt.width || Et.height !== gt.height) &&
                ((Et.width = gt.width), (Et.height = gt.height)),
                (sl.current = wc({
                  ctx: Ie,
                  canvasW: Et.width,
                  canvasH: Et.height,
                  videoEl: Wt,
                  webcamEl: xt.current,
                  isDemoMode: S,
                  timeSec: Ue,
                  config: a,
                  springState: an.current,
                  mouseEvents: oe,
                  areaCrop: $,
                })));
            }
          }
        },
        $t = (X) => {
          ((N = 0),
            !Me() && ((H = X), Ye(X), Me() || (N = requestAnimationFrame($t))));
        };
      return (
        (N = requestAnimationFrame($t)),
        (j = window.setInterval(() => {
          if (Me()) return;
          const X = performance.now();
          ((typeof document < "u" && document.hidden) || X - H >= 48) &&
            ((H = X), Ye(X));
        }, 20)),
        () => {
          ((A = !0),
            Ot(!1),
            Se && (Se(), (Se = null)),
            N && (cancelAnimationFrame(N), (N = 0)),
            j && (clearInterval(j), (j = 0)));
        }
      );
    }, [ne, le, ie, S, ce, V, a, J, fe, oe, $]));
  const Ir = M.useCallback(
      (N) => {
        const j = Number(Math.max(0, Math.min(T, N)).toFixed(2));
        ie || ((Rt.current = !1), we(!1), B.current && B.current.pause());
        const A = Ds(J, ce, V, a.playbackSpeed),
          de = Rc(A, j);
        ((Ke.current = de.outputTime),
          (At.current = j),
          W(j),
          !S && B.current && (B.current.currentTime = j));
      },
      [J, a.playbackSpeed, T, S, ie, V, ce],
    ),
    Xl = M.useCallback(() => {
      we((N) => {
        const j = !N;
        return (
          (Rt.current = j),
          !S &&
            B.current &&
            (j ? B.current.play().catch(() => {}) : B.current.pause()),
          j
        );
      });
    }, [S]),
    Gn = M.useCallback(async () => {
      var N, j;
      if ((N = window.studioAPI) != null && N.openHud) {
        await window.studioAPI.openHud(!0);
        return;
      }
      if (
        (it(!0), Y(!0), c(null), (j = window.studioAPI) != null && j.getSources)
      ) {
        const A = await window.studioAPI.getSources();
        (Y(!1), Array.isArray(A) ? re(A) : (re([]), c(A.error)));
      } else (Y(!1), re([]));
    }, []),
    al = M.useCallback(async () => {
      try {
        const N = await fetch("../api/launch-desktop", { method: "POST" }),
          j = await N.json().catch(() => ({}));
        N.ok && j.ok
          ? Pe("已在 macOS 桌面唤起独立版 Screen Studio 应用与悬浮录制条！")
          : Pe(
              j.error ||
                "当前环境未安装独立桌面版，请直接使用左侧「在工作台内直接录制」按钮",
            );
      } catch {
        Pe("无法连接工作台后端，请直接使用工作台内建录屏功能");
      }
    }, []),
    qt = M.useCallback(
      async (N, j, A) => {
        var Je, Ot;
        (it(!1),
          we(!1),
          Be(0),
          g(j || null),
          (F.current = j || null),
          (bn.current = []),
          (Tn.current = []));
        let de = !1,
          H = "";
        ((Yn.current = void 0),
          (yr.current =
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
          if ((Je = window.studioAPI) != null && Je.startMouseTracker) {
            const K = await window.studioAPI.startMouseTracker(A);
            K && K.ok
              ? ((de = !0),
                (Yn.current = K.trackerStartEpochMs),
                K.target &&
                  K.target.width > 10 &&
                  K.target.height > 10 &&
                  (yr.current = {
                    mode:
                      K.target.mode ||
                      (A == null ? void 0 : A.mode) ||
                      "display",
                    x: K.target.x,
                    y: K.target.y,
                    width: K.target.width,
                    height: K.target.height,
                    scaleFactor: K.target.scaleFactor,
                  }))
              : (H =
                  (K == null ? void 0 : K.error) || "原生鼠标追踪器未能启动");
          } else {
            const K = await fetch("../api/tracker/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(A || {}),
              }),
              Me = await K.json().catch(() => ({}));
            K.ok && Me.ok
              ? ((de = !0),
                (Yn.current = Me.trackerStartEpochMs),
                Me.target &&
                  Me.target.width > 10 &&
                  Me.target.height > 10 &&
                  (yr.current = {
                    mode:
                      Me.target.mode ||
                      (A == null ? void 0 : A.mode) ||
                      "display",
                    x: Me.target.x,
                    y: Me.target.y,
                    width: Me.target.width,
                    height: Me.target.height,
                    scaleFactor: Me.target.scaleFactor,
                  }))
              : (H = (Me == null ? void 0 : Me.error) || `HTTP ${K.status}`);
          }
        } catch (K) {
          H = (K == null ? void 0 : K.message) || "追踪器请求异常";
        }
        sn.current = de;
        const Ne = (K) => {
          const Me = Date.now();
          Tn.current.push({
            t: Math.max(0, performance.now() - Pn.current),
            epochMs: Me,
            x: Math.max(
              0,
              Math.min(1, K.clientX / Math.max(1, window.innerWidth)),
            ),
            y: Math.max(
              0,
              Math.min(1, K.clientY / Math.max(1, window.innerHeight)),
            ),
            inBounds: !0,
            type:
              K.type === "mousedown"
                ? "down"
                : K.type === "mouseup"
                  ? "up"
                  : "move",
            button: K.button,
          });
        };
        (window.addEventListener("mousemove", Ne),
          window.addEventListener("mousedown", Ne));
        const ge = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
          ? "video/webm;codecs=vp9,opus"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
            ? "video/webm;codecs=vp9"
            : "video/webm";
        let Ce;
        try {
          Ce = new MediaRecorder(N, { mimeType: ge, videoBitsPerSecond: 12e6 });
        } catch (K) {
          (window.removeEventListener("mousemove", Ne),
            window.removeEventListener("mousedown", Ne),
            N.getTracks().forEach((Me) => Me.stop()),
            de &&
              ((sn.current = !1),
              (Ot = window.studioAPI) != null && Ot.stopMouseTracker
                ? await window.studioAPI.stopMouseTracker().catch(() => {})
                : await fetch("../api/tracker/stop", { method: "POST" }).catch(
                    () => {},
                  )),
            Pe(
              `启动录制器失败: ${(K == null ? void 0 : K.message) || "不支持的媒体流格式"}`,
            ));
          return;
        }
        const ze = N.getVideoTracks()[0],
          Se = () => {
            if (Ce.state !== "inactive")
              try {
                Ce.stop();
              } catch {}
          };
        (ze == null || ze.addEventListener("ended", Se),
          (Ce.ondataavailable = (K) => {
            K.data && K.data.size > 0 && bn.current.push(K.data);
          }),
          (Ce.onstop = async () => {
            var Qe, ke, _t;
            (ze == null || ze.removeEventListener("ended", Se),
              window.removeEventListener("mousemove", Ne),
              window.removeEventListener("mousedown", Ne),
              N.getTracks().forEach((dt) => dt.stop()),
              (Qe = window.studioAPI) != null &&
                Qe.clearMask &&
                (await window.studioAPI.clearMask()));
            const K = Math.max(1, (performance.now() - Pn.current) / 1e3);
            let Me = [],
              at = Yn.current;
            if (sn.current)
              if (
                ((sn.current = !1),
                (ke = window.studioAPI) != null && ke.stopMouseTracker)
              ) {
                const dt = await window.studioAPI
                  .stopMouseTracker()
                  .catch(() => null);
                dt != null &&
                  dt.ok &&
                  Array.isArray(dt.events) &&
                  ((Me = dt.events),
                  dt.trackerStartEpochMs && (at = dt.trackerStartEpochMs));
              } else
                try {
                  const dt = await fetch("../api/tracker/stop", {
                    method: "POST",
                  });
                  if (dt.ok) {
                    const wt = await dt.json();
                    wt != null &&
                      wt.ok &&
                      Array.isArray(wt.events) &&
                      ((Me = wt.events),
                      wt.trackerStartEpochMs && (at = wt.trackerStartEpochMs));
                  }
                } catch {}
            const je = de && Me.length > 0,
              Ye = vc(
                je
                  ? {
                      events: Me,
                      recordStartEpochMs: vr.current,
                      trackerStartEpochMs: at,
                      captureBounds: yr.current,
                      areaCrop: F.current,
                    }
                  : {
                      events: Tn.current,
                      recordStartEpochMs: vr.current,
                      trackerStartEpochMs: vr.current,
                      captureBounds: null,
                      areaCrop: F.current,
                    },
              ),
              $t = new Blob(bn.current, { type: ge }),
              X = URL.createObjectURL($t);
            (h && URL.revokeObjectURL(h), I(X), v(!1), pe(!1));
            const He = Number(K.toFixed(2));
            (C(He),
              O(0),
              te(He),
              W(0),
              se([
                {
                  id: `clip-${Date.now()}`,
                  startTime: 0,
                  endTime: He,
                  speed: 1,
                },
              ]),
              Re(null),
              De(Ye));
            const rt = gc(Ye, K);
            (ve(rt), ye(((_t = rt[0]) == null ? void 0 : _t.id) || null));
            const Ue = Ye.filter((dt) => dt.type === "down").length,
              Ct = F.current
                ? ` · 区域裁剪 ${F.current.pxW}×${F.current.pxH}`
                : "";
            (Pe(
              je
                ? `录制完成 (${K.toFixed(1)}s${Ct}) — 原生追踪到录区内 ${Ue} 次鼠标点击，已生成 ${rt.length} 个自动缩放镜头`
                : de
                  ? `录制完成 (${K.toFixed(1)}s${Ct}) — 录制期间录区内无点击事件，可点击预览画面手动添加缩放焦点`
                  : `录制完成 (${K.toFixed(1)}s${Ct}) — 原生全局追踪未启用 (${H || "已降级为窗口内事件"})，可点击画面手动对焦`,
            ),
              B.current &&
                ((B.current.onloadedmetadata = null),
                (B.current.src = X),
                (B.current.currentTime = 0),
                B.current.play().catch(() => {}),
                (Rt.current = !0),
                we(!0)));
          }),
          (vn.current = Ce),
          (Pn.current = performance.now()),
          (vr.current = Date.now()),
          Ce.start(200),
          pe(!0),
          Pe(
            de
              ? "正在录制屏幕与原生全局鼠标轨迹... 在目标录区点击鼠标将自动生成缩放关键帧"
              : `正在录制屏幕 (原生追踪未就绪: ${H || "已降级为窗口内光标跟踪"})`,
          ));
      },
      [h],
    ),
    qo = M.useCallback(
      async (N) => {
        try {
          const j = await navigator.mediaDevices.getUserMedia({
            audio: !1,
            video: {
              mandatory: {
                chromeMediaSource: "desktop",
                chromeMediaSourceId: N.id,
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
                .forEach((H) => j.addTrack(H));
            } catch {}
          const A = {
            mode: N.isScreen ? "display" : "window",
            displayId: N.displayId,
            windowId: N.windowId,
            windowName: N.isScreen ? void 0 : N.name,
            bounds:
              N.screenWidth > 0 && N.screenHeight > 0
                ? {
                    x: N.boundsX ?? 0,
                    y: N.boundsY ?? 0,
                    width: N.screenWidth,
                    height: N.screenHeight,
                    scaleFactor: N.scaleFactor ?? 2,
                  }
                : null,
          };
          await qt(j, null, A);
        } catch (j) {
          c(
            (j == null ? void 0 : j.message) ||
              "无法启动指定源录制，请尝试调用系统屏幕选择器",
          );
        }
      },
      [y, qt],
    ),
    Zn = M.useCallback(async () => {
      try {
        const N = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 60 },
          audio: y,
        });
        await qt(N, null, { mode: "display" });
      } catch (N) {
        c((N == null ? void 0 : N.message) || "已取消屏幕录制选择");
      }
    }, [y, qt]),
    qn = M.useCallback(() => {
      var N, j, A;
      ((j = (N = window.studioAPI) == null ? void 0 : N.clearMask) == null ||
        j.call(N),
        vn.current && vn.current.state !== "inactive"
          ? vn.current.stop()
          : sn.current &&
            ((sn.current = !1),
            (A = window.studioAPI) != null && A.stopMouseTracker
              ? window.studioAPI.stopMouseTracker().catch(() => {})
              : fetch("../api/tracker/stop", { method: "POST" }).catch(
                  () => {},
                )));
    }, []);
  M.useEffect(() => {
    var A, de;
    if (!((A = window.studioAPI) != null && A.onCommandStartRecord)) return;
    const N = window.studioAPI.onCommandStartRecord(async (H) => {
        var Ne;
        try {
          (Z(H.micEnabled),
            H.cameraEnabled && !zt.current
              ? await Kn()
              : !H.cameraEnabled && zt.current && (await Kn()));
          let ge = H.sourceId,
            Ce;
          if ((Ne = window.studioAPI) != null && Ne.getSources) {
            const Se = await window.studioAPI.getSources();
            Array.isArray(Se) &&
              Se.length > 0 &&
              ((Ce =
                Se.find((Je) => Je.id === ge) ||
                Se.find((Je) => Je.isScreen) ||
                Se[0]),
              !ge && Ce && (ge = Ce.id));
          }
          const ze = {
            mode: H.mode,
            displayId: H.displayId ?? (Ce == null ? void 0 : Ce.displayId),
            windowId: H.windowId ?? (Ce == null ? void 0 : Ce.windowId),
            windowName: H.windowName ?? (Ce && !Ce.isScreen ? Ce.name : void 0),
            bounds:
              H.bounds ||
              (Ce && Ce.screenWidth > 0 && Ce.screenHeight > 0
                ? {
                    x: Ce.boundsX ?? 0,
                    y: Ce.boundsY ?? 0,
                    width: Ce.screenWidth,
                    height: Ce.screenHeight,
                    scaleFactor: Ce.scaleFactor ?? 2,
                  }
                : null),
          };
          if (ge) {
            const Se = await navigator.mediaDevices.getUserMedia({
              audio: !1,
              video: {
                mandatory: {
                  chromeMediaSource: "desktop",
                  chromeMediaSourceId: ge,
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
                  .forEach((Ot) => Se.addTrack(Ot));
              } catch {}
            await qt(Se, H.areaCrop || null, ze);
          } else {
            const Se = await navigator.mediaDevices.getDisplayMedia({
              video: { frameRate: 60 },
              audio: H.micEnabled,
            });
            await qt(Se, H.areaCrop || null, ze);
          }
        } catch (ge) {
          Pe(
            `从悬浮工具栏启动录制失败: ${(ge == null ? void 0 : ge.message) || "请检查录制权限"}`,
          );
        }
      }),
      j =
        (de = window.studioAPI) != null && de.onCommandStopRecord
          ? window.studioAPI.onCommandStopRecord(() => {
              qn();
            })
          : () => {};
    return () => {
      (N(), j());
    };
  }, [qn, Kn, qt]);
  const Lr = M.useCallback(
      (N) => {
        var de;
        const j = (de = N.target.files) == null ? void 0 : de[0];
        if (!j) return;
        const A = URL.createObjectURL(j);
        (h && URL.revokeObjectURL(h),
          (Rt.current = !1),
          we(!1),
          I(A),
          v(!1),
          De([]),
          ve([]),
          ye(null),
          (At.current = 0),
          (Ke.current = 0),
          W(0),
          B.current &&
            (B.current.pause(),
            (B.current.onloadedmetadata = null),
            (B.current.src = A),
            (B.current.onloadedmetadata = () => {
              var ge;
              B.current &&
                ((B.current.onloadedmetadata = null),
                B.current.pause(),
                (B.current.currentTime = 0));
              const H = Number(
                Math.max(
                  1,
                  ((ge = B.current) == null ? void 0 : ge.duration) || 10,
                ).toFixed(2),
              );
              (C(H),
                O(0),
                te(H),
                (At.current = 0),
                (Ke.current = 0),
                W(0),
                se([
                  {
                    id: `clip-${Date.now()}`,
                    startTime: 0,
                    endTime: H,
                    speed: 1,
                  },
                ]),
                Re(null));
              const Ne = {
                id: `zoom-${Date.now()}`,
                startTime: Number((H * 0.2).toFixed(2)),
                endTime: Number(Math.min(H, H * 0.55).toFixed(2)),
                scale: 1.9,
                targetX: 0.5,
                targetY: 0.5,
                mode: "manual",
              };
              (ve([Ne]),
                ye(Ne.id),
                (Rt.current = !1),
                we(!1),
                Pe(
                  `已导入视频「${j.name}」— 点击画面任意位置可设置缩放焦点，或在下方时间轴添加缩放块`,
                ));
            })));
      },
      [h],
    ),
    ul = M.useCallback(
      (N) => {
        const j = on.current,
          A = sl.current;
        if (!j || !A) return;
        const de = j.getBoundingClientRect(),
          H = ((N.clientX - de.left) / Math.max(1, de.width)) * j.width,
          Ne = ((N.clientY - de.top) / Math.max(1, de.height)) * j.height,
          ge = Math.max(
            0.05,
            Math.min(0.95, (H - A.frameX) / Math.max(1, A.frameW)),
          ),
          Ce = Math.max(
            0.05,
            Math.min(0.95, (Ne - A.frameY) / Math.max(1, A.frameH)),
          ),
          ze =
            fe.find((Se) => R >= Se.startTime && R <= Se.endTime) ||
            fe.find((Se) => Se.id === _e);
        if (ze)
          (ve((Se) =>
            Se.map((Je) =>
              Je.id === ze.id
                ? {
                    ...Je,
                    mode: "manual",
                    targetX: Number(ge.toFixed(3)),
                    targetY: Number(Ce.toFixed(3)),
                  }
                : Je,
            ),
          ),
            ye(ze.id),
            Pe(
              `已将缩放焦点更新至 (${Math.round(ge * 100)}%, ${Math.round(Ce * 100)}%)`,
            ));
        else {
          const Se = Math.max(0, Number((R - 0.2).toFixed(2))),
            Je = Math.min(T, Number((Se + 2.2).toFixed(2))),
            Ot = {
              id: `zoom-${Date.now()}`,
              startTime: Se,
              endTime: Math.max(Se + 0.6, Je),
              scale: 2,
              targetX: Number(ge.toFixed(3)),
              targetY: Number(Ce.toFixed(3)),
              mode: "manual",
            };
          (ve((K) => [...K, Ot].sort((Me, at) => Me.startTime - at.startTime)),
            ye(Ot.id),
            Pe(
              `已在 ${Se.toFixed(1)}s 处新建缩放块，焦点位于 (${Math.round(ge * 100)}%, ${Math.round(Ce * 100)}%)`,
            ));
        }
      },
      [R, T, _e, fe],
    ),
    Jo = M.useCallback(() => {
      const N = Math.max(0, Number(R.toFixed(2))),
        j = Math.min(T, Number((N + 2).toFixed(2))),
        A = Os(oe, R),
        de = {
          id: `zoom-${Date.now()}`,
          startTime: N,
          endTime: Math.max(N + 0.6, j),
          scale: 2,
          targetX: Number(A.x.toFixed(3)),
          targetY: Number(A.y.toFixed(3)),
          mode: oe.length > 0 ? "follow-cursor" : "manual",
        };
      (ve((H) => [...H, de].sort((Ne, ge) => Ne.startTime - ge.startTime)),
        ye(de.id));
    }, [R, T, oe]),
    ei = M.useCallback((N, j) => {
      ve((A) => A.map((de) => (de.id === N ? { ...de, ...j } : de)));
    }, []),
    ti = M.useCallback(
      (N) => {
        (ve((j) => j.filter((A) => A.id !== N)), _e === N && ye(null));
      },
      [_e],
    ),
    An = M.useCallback(() => {
      var j;
      if (oe.length === 0) {
        Pe("当前视频无系统鼠标轨迹数据，可点击预览画面直接手动添加缩放焦点");
        return;
      }
      const N = gc(oe, T);
      (ve(N),
        ye(((j = N[0]) == null ? void 0 : j.id) || null),
        Pe(`已根据鼠标点击事件重新生成 ${N.length} 个自动缩放区间`));
    }, [oe, T]),
    Yl = M.useCallback(() => {
      var j;
      const N = hc();
      (B.current && ((B.current.onloadedmetadata = null), B.current.pause()),
        v(!0),
        C(N.duration),
        O(0),
        te(N.duration),
        (At.current = 0),
        (Ke.current = 0),
        W(0),
        se([{ id: "clip-demo", startTime: 0, endTime: N.duration, speed: 1 }]),
        Re(null),
        De(N.mouseEvents),
        ve(N.zoomSegments),
        ye(((j = N.zoomSegments[0]) == null ? void 0 : j.id) || null),
        (Rt.current = !0),
        we(!0),
        Pe("已恢复内置交互演示工程"));
    }, []),
    Dr = M.useCallback(() => {
      var N;
      (N = Fn.current) == null || N.abort();
    }, []),
    cl = M.useCallback(async () => {
      var at;
      const N = on.current;
      if (!N || ie) return;
      const j = Ds(J, ce, V, a.playbackSpeed);
      if (j.slices.length === 0 || j.totalOutputDuration <= 0.05) {
        Pe(
          "导出失败：所有片段均已被标记跳过或有效时长为 0，请至少保留一段有效画面",
        );
        return;
      }
      const A = new AbortController();
      ((Fn.current = A), st(!0), Le(0), we(!1));
      const de = N.captureStream(60),
        H = [...de.getVideoTracks()];
      let Ne = null;
      if (!a.audioMuted)
        try {
          const je = window.AudioContext || window.webkitAudioContext;
          if (je) {
            (!zn.current || zn.current.state === "closed") &&
              (zn.current = new je());
            const Ye = zn.current;
            if (
              (Ye.state === "suspended" && (await Ye.resume().catch(() => {})),
              (Ne = Ye.createMediaStreamDestination()),
              !S && B.current)
            )
              (Qn.current ||
                ((Qn.current = Ye.createMediaElementSource(B.current)),
                Qn.current.connect(Ye.destination)),
                Qn.current.connect(Ne));
            else if (S) {
              const X = Ye.createOscillator(),
                He = Ye.createGain();
              ((X.type = "sine"),
                (X.frequency.value = 440),
                (He.gain.value = 1e-4),
                X.connect(He),
                He.connect(Ne),
                X.start(),
                A.signal.addEventListener("abort", () => {
                  try {
                    (X.stop(), X.disconnect());
                  } catch {}
                }));
            }
            const $t = Ne.stream.getAudioTracks()[0];
            $t && H.push($t);
          }
        } catch {
          if (!S && B.current && B.current.captureStream)
            try {
              B.current
                .captureStream()
                .getAudioTracks()
                .forEach((Ye) => H.push(Ye));
            } catch {}
        }
      const ge = new MediaStream(H),
        Ce =
          MediaRecorder.isTypeSupported("video/mp4;codecs=avc1,mp4a.40.2") ||
          MediaRecorder.isTypeSupported("video/mp4;codecs=avc1"),
        ze = Ce
          ? MediaRecorder.isTypeSupported("video/mp4;codecs=avc1,mp4a.40.2")
            ? "video/mp4;codecs=avc1,mp4a.40.2"
            : "video/mp4;codecs=avc1"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
            ? "video/webm;codecs=vp9,opus"
            : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
              ? "video/webm;codecs=vp9"
              : "video/webm",
        Se = Ce ? "mp4" : "webm",
        Je =
          typeof window.__screenStudioExportStallTimeoutMs == "number" &&
          window.__screenStudioExportStallTimeoutMs > 0
            ? window.__screenStudioExportStallTimeoutMs
            : 1500,
        Ot = async (je, Ye) => {
          (Math.abs(je.currentTime - Ye) < 0.015 && je.readyState >= 2) ||
            (await new Promise(($t, X) => {
              let He = !1;
              const rt = window.setTimeout(() => {
                  He ||
                    ((He = !0),
                    Qe(),
                    je.seeking || je.readyState < 2
                      ? X(
                          new Error(
                            "导出超时失败：视频帧跳转或编码响应超时，未保存残缺文件",
                          ),
                        )
                      : $t());
                }, Je),
                Ue = () => {
                  He || ((He = !0), Qe(), $t());
                },
                Ct = () => {
                  He || ((He = !0), Qe(), X(new Error("视频解码或定位失败")));
                },
                Qe = () => {
                  (clearTimeout(rt),
                    je.removeEventListener("seeked", Ue),
                    je.removeEventListener("error", Ct));
                };
              (je.addEventListener("seeked", Ue, { once: !0 }),
                je.addEventListener("error", Ct, { once: !0 }));
              try {
                je.currentTime = Ye;
              } catch (ke) {
                (Qe(), X(ke));
              }
            }));
        };
      let K = null;
      const Me = () => {
        if (
          ((me.current = null),
          (un.current = 0),
          (Rn.current = !1),
          K !== null && (clearInterval(K), (K = null)),
          Ne && Qn.current)
        )
          try {
            Qn.current.disconnect(Ne);
          } catch {}
        (de.getTracks().forEach((je) => je.stop()),
          Ne == null || Ne.stream.getTracks().forEach((je) => je.stop()),
          !S && B.current && B.current.pause(),
          we(!1),
          st(!1));
      };
      try {
        const je = j.slices[0];
        if (
          ((Ke.current = 0),
          (un.current = 0),
          (Rn.current = !1),
          (At.current = je.sourceStart),
          W(je.sourceStart),
          (an.current = yc()),
          !S && B.current)
        ) {
          B.current.pause();
          const Ae = a.preservePitch ?? !0;
          ("preservesPitch" in B.current && (B.current.preservesPitch = Ae),
            (B.current.playbackRate = je.effectiveSpeed),
            await Ot(B.current, je.sourceStart));
        }
        const Ye = N.getContext("2d");
        if (Ye) {
          const Ae = B.current,
            Ge = xc(
              a.aspectRatio,
              (Ae == null ? void 0 : Ae.videoWidth) || 1920,
              (Ae == null ? void 0 : Ae.videoHeight) || 1080,
            );
          (N.width !== Ge.width || N.height !== Ge.height) &&
            ((N.width = Ge.width), (N.height = Ge.height));
          const pt =
            fe.find(
              (Vt) =>
                je.sourceStart >= Vt.startTime && je.sourceStart <= Vt.endTime,
            ) || null;
          wc({
            ctx: Ye,
            canvasW: N.width,
            canvasH: N.height,
            videoEl: Ae,
            webcamEl: xt.current,
            isDemoMode: S,
            timeSec: je.sourceStart,
            config: a,
            springState: an.current,
            mouseEvents: oe,
            activeSegment: pt,
            areaCrop: $,
          });
        }
        if (A.signal.aborted) {
          (Me(), Le(0), Pe("已取消视频导出"));
          return;
        }
        const $t = [],
          X = new MediaRecorder(ge, {
            mimeType: ze,
            videoBitsPerSecond: 16e6,
            audioBitsPerSecond: 192e3,
          });
        X.ondataavailable = (Ae) => {
          Ae.data && Ae.data.size > 0 && $t.push(Ae.data);
        };
        let He = !1,
          rt = !1;
        const Ue = new Promise((Ae, Ge) => {
          ((X.onerror = () => Ge(new Error("MediaRecorder 编码导出异常"))),
            (X.onstop = () => {
              A.signal.aborted || rt
                ? Ae(null)
                : Ae(new Blob($t, { type: ze }));
            }));
        });
        A.signal.addEventListener("abort", () => {
          if (X.state !== "inactive")
            try {
              X.stop();
            } catch {}
        });
        const Ct = performance.now();
        ((me.current = Ct),
          X.start(100),
          we(!0),
          !S && B.current && (await B.current.play().catch(() => {})));
        const Qe = j.totalOutputDuration * 1e3,
          ke = Qe + Math.max(3e3, j.slices.length * Je + 1500);
        let _t = Ke.current * 1e3,
          dt = Ct;
        K = window.setInterval(() => {
          if (A.signal.aborted) {
            K !== null && clearInterval(K);
            return;
          }
          const Ae = performance.now(),
            Ge = Ke.current * 1e3,
            pt = Ae - Ct;
          Ge > _t + 0.5 && ((_t = Ge), (dt = Ae));
          const Vt = Math.min(99, Math.round((Ge / Math.max(100, Qe)) * 100));
          if ((Le(Vt), Ge >= Qe - 15 && !Rn.current)) {
            ((He = !0),
              K !== null && (clearInterval(K), (K = null)),
              X.state !== "inactive" && X.stop());
            return;
          }
          (Ae - dt >= Je || pt >= ke) &&
            ((rt = !0),
            K !== null && (clearInterval(K), (K = null)),
            X.state !== "inactive" && X.stop());
        }, 40);
        const wt = await Ue;
        if ((Me(), A.signal.aborted)) {
          (Le(0), Pe("已取消视频导出"));
          return;
        }
        if (rt || !He || !wt) {
          (Le(0), Pe("导出超时失败：视频帧跳转或编码响应超时，未保存残缺文件"));
          return;
        }
        if ((Le(100), (at = window.studioAPI) != null && at.saveVideo)) {
          const Ae = await wt.arrayBuffer(),
            Ge = await window.studioAPI.saveVideo(Ae, Se);
          !Ge.canceled && Ge.filePath
            ? Pe(
                `视频已成功导出 (${j.totalOutputDuration.toFixed(1)}s) 至: ${Ge.filePath}`,
              )
            : Pe("已取消导出保存");
        } else {
          try {
            const pt = await wt.arrayBuffer(),
              Vt = await fetch(`../api/export?ext=${Se}`, {
                method: "POST",
                headers: { "Content-Type": "application/octet-stream" },
                body: pt,
              });
            if (Vt.ok) {
              const Jt = await Vt.json();
              if (Jt.downloadUrl) {
                const jt = document.createElement("a");
                ((jt.href = Jt.downloadUrl),
                  (jt.download = Jt.fileName || `ScreenStudio-Export.${Se}`),
                  document.body.appendChild(jt),
                  jt.click(),
                  jt.remove(),
                  Pe(
                    `视频已导出保存 (${Jt.fileName} · 时长 ${j.totalOutputDuration.toFixed(1)}s)`,
                  ));
                return;
              }
            }
          } catch {}
          const Ae = URL.createObjectURL(wt),
            Ge = document.createElement("a");
          ((Ge.href = Ae),
            (Ge.download = `ScreenStudio-Export.${Se}`),
            Ge.click(),
            setTimeout(() => URL.revokeObjectURL(Ae), 1e4),
            Pe(
              `视频已合成并开始下载 (时长 ${j.totalOutputDuration.toFixed(1)}s)`,
            ));
        }
      } catch (je) {
        (Me(), Le(0));
        const Ye = (je == null ? void 0 : je.message) || "发生未知错误";
        Pe(Ye.startsWith("导出超时失败") ? Ye : `导出中断: ${Ye}`);
      }
    }, [$, J, a, S, ie, oe, V, ce, fe]);
  return (
    M.useEffect(() => {
      window.__screenStudioTest = {
        loadSyntheticProject: async (N) => {
          ((Rt.current = !1),
            we(!1),
            N.config && d((j) => ({ ...j, ...N.config })),
            C(N.duration),
            O(0),
            te(N.duration),
            W(0),
            (At.current = 0),
            (Ke.current = 0),
            se(N.clipSegments),
            ve(N.zoomSegments),
            De(N.mouseEvents),
            N.videoUrl && B.current
              ? ((B.current.onloadedmetadata = null),
                B.current.pause(),
                I(N.videoUrl),
                v(!1),
                (B.current.src = N.videoUrl),
                await new Promise((j, A) => {
                  if (!B.current) return j();
                  ((B.current.onloadeddata = () => {
                    (B.current &&
                      ((B.current.onloadeddata = null),
                      (B.current.onerror = null)),
                      j());
                  }),
                    (B.current.onerror = () => {
                      (B.current &&
                        ((B.current.onloadeddata = null),
                        (B.current.onerror = null)),
                        A(new Error("Failed to load synthetic video")));
                    }));
                }))
              : v(!!(N.isDemoMode ?? !0)));
        },
        triggerExport: () => cl(),
        cancelExport: () => Dr(),
        getState: () => ({
          isExporting: ie,
          exportProgress: qe,
          isPlaying: Rt.current,
          currentTime: At.current,
          outputTime: Ke.current,
          clipSegments: J,
          scale: an.current.scale,
          focusX: an.current.focusX,
          focusY: an.current.focusY,
          statusBanner: Pt,
        }),
      };
    }, [J, qe, Dr, cl, ie, ne, Pt]),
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
          ref: xt,
          className: "hidden",
          playsInline: !0,
          muted: !0,
        }),
        s.jsxs("header", {
          className: `h-13 bg-[#12141a] border-b border-[#222632] flex items-center justify-between ${(ml = window.studioAPI) != null && ml.isDesktopApp ? "pl-20" : "pl-4"} pr-4 py-2.5 app-drag-region shrink-0`,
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
                      children: s.jsx(Ws, { className: "w-4 h-4 text-white" }),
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
                              (Ql = window.studioAPI) != null && Ql.isDesktopApp
                                ? "macOS Desktop + Floating HUD"
                                : Xe.hasNativeTracker
                                  ? "Workbench + Native Tracker"
                                  : "Web Workbench Mode",
                          }),
                        ],
                      }),
                    }),
                  ],
                }),
                s.jsx("div", { className: "h-4 w-px bg-[#262b38] mx-1" }),
                le
                  ? s.jsxs("button", {
                      onClick: qn,
                      className:
                        "flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold animate-pulse shadow-lg transition",
                      children: [
                        s.jsx(Pc, { className: "w-3.5 h-3.5 fill-white" }),
                        "停止录制 (",
                        xe,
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
                            (Kl = window.studioAPI) != null && Kl.isDesktopApp
                              ? Gn
                              : Zn,
                          className:
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-sm transition",
                          children: [
                            s.jsx(zc, { className: "w-3.5 h-3.5" }),
                            (nt = window.studioAPI) != null && nt.isDesktopApp
                              ? "桌面悬浮录制条 (Display / Window / Area / Device)"
                              : Xe.hasNativeTracker
                                ? "在工作台内直接录制 (连动 macOS 原生鼠标追踪)"
                                : "在工作台内录制屏幕 (浏览器标准录制)",
                          ],
                        }),
                        !((Gl = window.studioAPI) != null && Gl.isDesktopApp) &&
                          Xe.desktopAppInstalled &&
                          s.jsx("button", {
                            onClick: al,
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
                      onChange: Lr,
                      className: "hidden",
                    }),
                  ],
                }),
                !S &&
                  s.jsx("button", {
                    onClick: Yl,
                    className:
                      "px-2.5 py-1.5 rounded-lg bg-[#181b24] hover:bg-[#212632] text-xs text-zinc-400 hover:text-zinc-200 transition",
                    children: "切回演示工程",
                  }),
              ],
            }),
            Pt &&
              s.jsxs("div", {
                className:
                  "hidden xl:flex items-center gap-1.5 bg-[#171a22] border border-[#252a37] px-3 py-1 rounded-full text-[11px] text-zinc-300 max-w-md truncate",
                children: [
                  s.jsx(Mf, {
                    className: "w-3.5 h-3.5 text-emerald-400 shrink-0",
                  }),
                  s.jsx("span", { className: "truncate", children: Pt }),
                ],
              }),
            s.jsx("div", {
              className: "flex items-center gap-2.5 app-no-drag",
              children: ie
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
                        onClick: Dr,
                        className:
                          "px-2.5 py-1.5 rounded-lg bg-rose-600/25 hover:bg-rose-600/40 border border-rose-500/40 text-rose-200 text-xs font-medium transition",
                        children: "取消导出",
                      }),
                    ],
                  })
                : s.jsxs("button", {
                    onClick: cl,
                    disabled: le,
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
                    ref: on,
                    onClick: ul,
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
                        Math.abs(an.current.scale - 1) > 0.05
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
              onChange: xn,
              onToggleWebcamDevice: Kn,
            }),
          ],
        }),
        s.jsx(Zf, {
          duration: T,
          currentTime: R,
          trimStart: ce,
          trimEnd: V,
          isPlaying: ne,
          clipSegments: J,
          selectedClipId: Ve,
          zoomSegments: fe,
          selectedSegmentId: _e,
          mouseEvents: oe,
          onSeek: Ir,
          onTogglePlay: Xl,
          onTrimChange: (N, j) => {
            (O(N), te(j), (R < N || R > j) && Ir(N));
          },
          onSelectClip: Re,
          onSplitClipAtPlayhead: _r,
          onUpdateClip: Ul,
          onDeleteOrRestoreClip: Vl,
          onResetClips: Bl,
          onSelectSegment: ye,
          onAddSegment: Jo,
          onUpdateSegment: ei,
          onDeleteSegment: ti,
          onRegenerateAutoZoom: An,
        }),
        s.jsx(Jf, {
          isOpen: $e,
          sources: _,
          loading: z,
          error: L,
          micEnabled: y,
          webcamEnabled: a.webcamEnabled,
          onRefresh: Gn,
          onToggleMic: () => Z((N) => !N),
          onToggleWebcam: Kn,
          onSelectSourceAndRecord: qo,
          onBrowserFallbackRecord: Zn,
          onClose: () => it(!1),
        }),
      ],
    })
  );
}
yf.createRoot(document.getElementById("root")).render(
  s.jsx(M.StrictMode, { children: s.jsx(lp, {}) }),
);
