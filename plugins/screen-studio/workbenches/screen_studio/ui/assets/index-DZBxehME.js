(function () {
  const a = document.createElement("link").relList;
  if (a && a.supports && a.supports("modulepreload")) return;
  for (const v of document.querySelectorAll('link[rel="modulepreload"]')) S(v);
  new MutationObserver((v) => {
    for (const h of v)
      if (h.type === "childList")
        for (const L of h.addedNodes)
          L.tagName === "LINK" && L.rel === "modulepreload" && S(L);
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
function mc(u) {
  return u && u.__esModule && Object.prototype.hasOwnProperty.call(u, "default")
    ? u.default
    : u;
}
var Ss = { exports: {} },
  Al = {},
  Ns = { exports: {} },
  Me = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var qu;
function lf() {
  if (qu) return Me;
  qu = 1;
  var u = Symbol.for("react.element"),
    a = Symbol.for("react.portal"),
    d = Symbol.for("react.fragment"),
    S = Symbol.for("react.strict_mode"),
    v = Symbol.for("react.profiler"),
    h = Symbol.for("react.provider"),
    L = Symbol.for("react.context"),
    $ = Symbol.for("react.forward_ref"),
    g = Symbol.for("react.suspense"),
    F = Symbol.for("react.memo"),
    b = Symbol.for("react.lazy"),
    T = Symbol.iterator;
  function D(c) {
    return c === null || typeof c != "object"
      ? null
      : ((c = (T && c[T]) || c["@@iterator"]),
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
    ae = Object.assign,
    A = {};
  function H(c, y, Q) {
    ((this.props = c),
      (this.context = y),
      (this.refs = A),
      (this.updater = Q || W));
  }
  ((H.prototype.isReactComponent = {}),
    (H.prototype.setState = function (c, y) {
      if (typeof c != "object" && typeof c != "function" && c != null)
        throw Error(
          "setState(...): takes an object of state variables to update or a function which returns an object of state variables.",
        );
      this.updater.enqueueSetState(this, c, y, "setState");
    }),
    (H.prototype.forceUpdate = function (c) {
      this.updater.enqueueForceUpdate(this, c, "forceUpdate");
    }));
  function Z() {}
  Z.prototype = H.prototype;
  function ne(c, y, Q) {
    ((this.props = c),
      (this.context = y),
      (this.refs = A),
      (this.updater = Q || W));
  }
  var xe = (ne.prototype = new Z());
  ((xe.constructor = ne), ae(xe, H.prototype), (xe.isPureReactComponent = !0));
  var q = Array.isArray,
    oe = Object.prototype.hasOwnProperty,
    Oe = { current: null },
    be = { key: !0, ref: !0, __self: !0, __source: !0 };
  function re(c, y, Q) {
    var te,
      ue = {},
      he = null,
      Ee = null;
    if (y != null)
      for (te in (y.ref !== void 0 && (Ee = y.ref),
      y.key !== void 0 && (he = "" + y.key),
      y))
        oe.call(y, te) && !be.hasOwnProperty(te) && (ue[te] = y[te]);
    var _e = arguments.length - 2;
    if (_e === 1) ue.children = Q;
    else if (1 < _e) {
      for (var $e = Array(_e), ve = 0; ve < _e; ve++)
        $e[ve] = arguments[ve + 2];
      ue.children = $e;
    }
    if (c && c.defaultProps)
      for (te in ((_e = c.defaultProps), _e))
        ue[te] === void 0 && (ue[te] = _e[te]);
    return {
      $$typeof: u,
      type: c,
      key: he,
      ref: Ee,
      props: ue,
      _owner: Oe.current,
    };
  }
  function Re(c, y) {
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
  function pe(c) {
    var y = { "=": "=0", ":": "=2" };
    return (
      "$" +
      c.replace(/[=:]/g, function (Q) {
        return y[Q];
      })
    );
  }
  var Te = /\/+/g;
  function me(c, y) {
    return typeof c == "object" && c !== null && c.key != null
      ? pe("" + c.key)
      : y.toString(36);
  }
  function De(c, y, Q, te, ue) {
    var he = typeof c;
    (he === "undefined" || he === "boolean") && (c = null);
    var Ee = !1;
    if (c === null) Ee = !0;
    else
      switch (he) {
        case "string":
        case "number":
          Ee = !0;
          break;
        case "object":
          switch (c.$$typeof) {
            case u:
            case a:
              Ee = !0;
          }
      }
    if (Ee)
      return (
        (Ee = c),
        (ue = ue(Ee)),
        (c = te === "" ? "." + me(Ee, 0) : te),
        q(ue)
          ? ((Q = ""),
            c != null && (Q = c.replace(Te, "$&/") + "/"),
            De(ue, y, Q, "", function (ve) {
              return ve;
            }))
          : ue != null &&
            (de(ue) &&
              (ue = Re(
                ue,
                Q +
                  (!ue.key || (Ee && Ee.key === ue.key)
                    ? ""
                    : ("" + ue.key).replace(Te, "$&/") + "/") +
                  c,
              )),
            y.push(ue)),
        1
      );
    if (((Ee = 0), (te = te === "" ? "." : te + ":"), q(c)))
      for (var _e = 0; _e < c.length; _e++) {
        he = c[_e];
        var $e = te + me(he, _e);
        Ee += De(he, y, Q, $e, ue);
      }
    else if ((($e = D(c)), typeof $e == "function"))
      for (c = $e.call(c), _e = 0; !(he = c.next()).done;)
        ((he = he.value),
          ($e = te + me(he, _e++)),
          (Ee += De(he, y, Q, $e, ue)));
    else if (he === "object")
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
    return Ee;
  }
  function Je(c, y, Q) {
    if (c == null) return c;
    var te = [],
      ue = 0;
    return (
      De(c, te, "", "", function (he) {
        return y.call(Q, he, ue++);
      }),
      te
    );
  }
  function R(c) {
    if (c._status === -1) {
      var y = c._result;
      ((y = y()),
        y.then(
          function (Q) {
            (c._status === 0 || c._status === -1) &&
              ((c._status = 1), (c._result = Q));
          },
          function (Q) {
            (c._status === 0 || c._status === -1) &&
              ((c._status = 2), (c._result = Q));
          },
        ),
        c._status === -1 && ((c._status = 0), (c._result = y)));
    }
    if (c._status === 1) return c._result.default;
    throw c._result;
  }
  var ee = { current: null },
    z = { transition: null },
    V = {
      ReactCurrentDispatcher: ee,
      ReactCurrentBatchConfig: z,
      ReactCurrentOwner: Oe,
    };
  function _() {
    throw Error("act(...) is not supported in production builds of React.");
  }
  return (
    (Me.Children = {
      map: Je,
      forEach: function (c, y, Q) {
        Je(
          c,
          function () {
            y.apply(this, arguments);
          },
          Q,
        );
      },
      count: function (c) {
        var y = 0;
        return (
          Je(c, function () {
            y++;
          }),
          y
        );
      },
      toArray: function (c) {
        return (
          Je(c, function (y) {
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
    (Me.Component = H),
    (Me.Fragment = d),
    (Me.Profiler = v),
    (Me.PureComponent = ne),
    (Me.StrictMode = S),
    (Me.Suspense = g),
    (Me.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = V),
    (Me.act = _),
    (Me.cloneElement = function (c, y, Q) {
      if (c == null)
        throw Error(
          "React.cloneElement(...): The argument must be a React element, but you passed " +
            c +
            ".",
        );
      var te = ae({}, c.props),
        ue = c.key,
        he = c.ref,
        Ee = c._owner;
      if (y != null) {
        if (
          (y.ref !== void 0 && ((he = y.ref), (Ee = Oe.current)),
          y.key !== void 0 && (ue = "" + y.key),
          c.type && c.type.defaultProps)
        )
          var _e = c.type.defaultProps;
        for ($e in y)
          oe.call(y, $e) &&
            !be.hasOwnProperty($e) &&
            (te[$e] = y[$e] === void 0 && _e !== void 0 ? _e[$e] : y[$e]);
      }
      var $e = arguments.length - 2;
      if ($e === 1) te.children = Q;
      else if (1 < $e) {
        _e = Array($e);
        for (var ve = 0; ve < $e; ve++) _e[ve] = arguments[ve + 2];
        te.children = _e;
      }
      return {
        $$typeof: u,
        type: c.type,
        key: ue,
        ref: he,
        props: te,
        _owner: Ee,
      };
    }),
    (Me.createContext = function (c) {
      return (
        (c = {
          $$typeof: L,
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
    (Me.createElement = re),
    (Me.createFactory = function (c) {
      var y = re.bind(null, c);
      return ((y.type = c), y);
    }),
    (Me.createRef = function () {
      return { current: null };
    }),
    (Me.forwardRef = function (c) {
      return { $$typeof: $, render: c };
    }),
    (Me.isValidElement = de),
    (Me.lazy = function (c) {
      return { $$typeof: b, _payload: { _status: -1, _result: c }, _init: R };
    }),
    (Me.memo = function (c, y) {
      return { $$typeof: F, type: c, compare: y === void 0 ? null : y };
    }),
    (Me.startTransition = function (c) {
      var y = z.transition;
      z.transition = {};
      try {
        c();
      } finally {
        z.transition = y;
      }
    }),
    (Me.unstable_act = _),
    (Me.useCallback = function (c, y) {
      return ee.current.useCallback(c, y);
    }),
    (Me.useContext = function (c) {
      return ee.current.useContext(c);
    }),
    (Me.useDebugValue = function () {}),
    (Me.useDeferredValue = function (c) {
      return ee.current.useDeferredValue(c);
    }),
    (Me.useEffect = function (c, y) {
      return ee.current.useEffect(c, y);
    }),
    (Me.useId = function () {
      return ee.current.useId();
    }),
    (Me.useImperativeHandle = function (c, y, Q) {
      return ee.current.useImperativeHandle(c, y, Q);
    }),
    (Me.useInsertionEffect = function (c, y) {
      return ee.current.useInsertionEffect(c, y);
    }),
    (Me.useLayoutEffect = function (c, y) {
      return ee.current.useLayoutEffect(c, y);
    }),
    (Me.useMemo = function (c, y) {
      return ee.current.useMemo(c, y);
    }),
    (Me.useReducer = function (c, y, Q) {
      return ee.current.useReducer(c, y, Q);
    }),
    (Me.useRef = function (c) {
      return ee.current.useRef(c);
    }),
    (Me.useState = function (c) {
      return ee.current.useState(c);
    }),
    (Me.useSyncExternalStore = function (c, y, Q) {
      return ee.current.useSyncExternalStore(c, y, Q);
    }),
    (Me.useTransition = function () {
      return ee.current.useTransition();
    }),
    (Me.version = "18.3.1"),
    Me
  );
}
var Ju;
function Rs() {
  return (Ju || ((Ju = 1), (Ns.exports = lf())), Ns.exports);
}
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var ec;
function of() {
  if (ec) return Al;
  ec = 1;
  var u = Rs(),
    a = Symbol.for("react.element"),
    d = Symbol.for("react.fragment"),
    S = Object.prototype.hasOwnProperty,
    v = u.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,
    h = { key: !0, ref: !0, __self: !0, __source: !0 };
  function L($, g, F) {
    var b,
      T = {},
      D = null,
      W = null;
    (F !== void 0 && (D = "" + F),
      g.key !== void 0 && (D = "" + g.key),
      g.ref !== void 0 && (W = g.ref));
    for (b in g) S.call(g, b) && !h.hasOwnProperty(b) && (T[b] = g[b]);
    if ($ && $.defaultProps)
      for (b in ((g = $.defaultProps), g)) T[b] === void 0 && (T[b] = g[b]);
    return {
      $$typeof: a,
      type: $,
      key: D,
      ref: W,
      props: T,
      _owner: v.current,
    };
  }
  return ((Al.Fragment = d), (Al.jsx = L), (Al.jsxs = L), Al);
}
var tc;
function sf() {
  return (tc || ((tc = 1), (Ss.exports = of())), Ss.exports);
}
var s = sf(),
  Xr = Rs();
const C = mc(Xr);
var Vo = {},
  js = { exports: {} },
  Lt = {},
  Cs = { exports: {} },
  Ms = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var nc;
function af() {
  return (
    nc ||
      ((nc = 1),
      (function (u) {
        function a(z, V) {
          var _ = z.length;
          z.push(V);
          e: for (; 0 < _;) {
            var c = (_ - 1) >>> 1,
              y = z[c];
            if (0 < v(y, V)) ((z[c] = V), (z[_] = y), (_ = c));
            else break e;
          }
        }
        function d(z) {
          return z.length === 0 ? null : z[0];
        }
        function S(z) {
          if (z.length === 0) return null;
          var V = z[0],
            _ = z.pop();
          if (_ !== V) {
            z[0] = _;
            e: for (var c = 0, y = z.length, Q = y >>> 1; c < Q;) {
              var te = 2 * (c + 1) - 1,
                ue = z[te],
                he = te + 1,
                Ee = z[he];
              if (0 > v(ue, _))
                he < y && 0 > v(Ee, ue)
                  ? ((z[c] = Ee), (z[he] = _), (c = he))
                  : ((z[c] = ue), (z[te] = _), (c = te));
              else if (he < y && 0 > v(Ee, _))
                ((z[c] = Ee), (z[he] = _), (c = he));
              else break e;
            }
          }
          return V;
        }
        function v(z, V) {
          var _ = z.sortIndex - V.sortIndex;
          return _ !== 0 ? _ : z.id - V.id;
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
          var L = Date,
            $ = L.now();
          u.unstable_now = function () {
            return L.now() - $;
          };
        }
        var g = [],
          F = [],
          b = 1,
          T = null,
          D = 3,
          W = !1,
          ae = !1,
          A = !1,
          H = typeof setTimeout == "function" ? setTimeout : null,
          Z = typeof clearTimeout == "function" ? clearTimeout : null,
          ne = typeof setImmediate < "u" ? setImmediate : null;
        typeof navigator < "u" &&
          navigator.scheduling !== void 0 &&
          navigator.scheduling.isInputPending !== void 0 &&
          navigator.scheduling.isInputPending.bind(navigator.scheduling);
        function xe(z) {
          for (var V = d(F); V !== null;) {
            if (V.callback === null) S(F);
            else if (V.startTime <= z)
              (S(F), (V.sortIndex = V.expirationTime), a(g, V));
            else break;
            V = d(F);
          }
        }
        function q(z) {
          if (((A = !1), xe(z), !ae))
            if (d(g) !== null) ((ae = !0), R(oe));
            else {
              var V = d(F);
              V !== null && ee(q, V.startTime - z);
            }
        }
        function oe(z, V) {
          ((ae = !1), A && ((A = !1), Z(re), (re = -1)), (W = !0));
          var _ = D;
          try {
            for (
              xe(V), T = d(g);
              T !== null && (!(T.expirationTime > V) || (z && !pe()));
            ) {
              var c = T.callback;
              if (typeof c == "function") {
                ((T.callback = null), (D = T.priorityLevel));
                var y = c(T.expirationTime <= V);
                ((V = u.unstable_now()),
                  typeof y == "function"
                    ? (T.callback = y)
                    : T === d(g) && S(g),
                  xe(V));
              } else S(g);
              T = d(g);
            }
            if (T !== null) var Q = !0;
            else {
              var te = d(F);
              (te !== null && ee(q, te.startTime - V), (Q = !1));
            }
            return Q;
          } finally {
            ((T = null), (D = _), (W = !1));
          }
        }
        var Oe = !1,
          be = null,
          re = -1,
          Re = 5,
          de = -1;
        function pe() {
          return !(u.unstable_now() - de < Re);
        }
        function Te() {
          if (be !== null) {
            var z = u.unstable_now();
            de = z;
            var V = !0;
            try {
              V = be(!0, z);
            } finally {
              V ? me() : ((Oe = !1), (be = null));
            }
          } else Oe = !1;
        }
        var me;
        if (typeof ne == "function")
          me = function () {
            ne(Te);
          };
        else if (typeof MessageChannel < "u") {
          var De = new MessageChannel(),
            Je = De.port2;
          ((De.port1.onmessage = Te),
            (me = function () {
              Je.postMessage(null);
            }));
        } else
          me = function () {
            H(Te, 0);
          };
        function R(z) {
          ((be = z), Oe || ((Oe = !0), me()));
        }
        function ee(z, V) {
          re = H(function () {
            z(u.unstable_now());
          }, V);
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
            ae || W || ((ae = !0), R(oe));
          }),
          (u.unstable_forceFrameRate = function (z) {
            0 > z || 125 < z
              ? console.error(
                  "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported",
                )
              : (Re = 0 < z ? Math.floor(1e3 / z) : 5);
          }),
          (u.unstable_getCurrentPriorityLevel = function () {
            return D;
          }),
          (u.unstable_getFirstCallbackNode = function () {
            return d(g);
          }),
          (u.unstable_next = function (z) {
            switch (D) {
              case 1:
              case 2:
              case 3:
                var V = 3;
                break;
              default:
                V = D;
            }
            var _ = D;
            D = V;
            try {
              return z();
            } finally {
              D = _;
            }
          }),
          (u.unstable_pauseExecution = function () {}),
          (u.unstable_requestPaint = function () {}),
          (u.unstable_runWithPriority = function (z, V) {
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
            var _ = D;
            D = z;
            try {
              return V();
            } finally {
              D = _;
            }
          }),
          (u.unstable_scheduleCallback = function (z, V, _) {
            var c = u.unstable_now();
            switch (
              (typeof _ == "object" && _ !== null
                ? ((_ = _.delay),
                  (_ = typeof _ == "number" && 0 < _ ? c + _ : c))
                : (_ = c),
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
              (y = _ + y),
              (z = {
                id: b++,
                callback: V,
                priorityLevel: z,
                startTime: _,
                expirationTime: y,
                sortIndex: -1,
              }),
              _ > c
                ? ((z.sortIndex = _),
                  a(F, z),
                  d(g) === null &&
                    z === d(F) &&
                    (A ? (Z(re), (re = -1)) : (A = !0), ee(q, _ - c)))
                : ((z.sortIndex = y), a(g, z), ae || W || ((ae = !0), R(oe))),
              z
            );
          }),
          (u.unstable_shouldYield = pe),
          (u.unstable_wrapCallback = function (z) {
            var V = D;
            return function () {
              var _ = D;
              D = V;
              try {
                return z.apply(this, arguments);
              } finally {
                D = _;
              }
            };
          }));
      })(Ms)),
    Ms
  );
}
var rc;
function uf() {
  return (rc || ((rc = 1), (Cs.exports = af())), Cs.exports);
}
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var lc;
function cf() {
  if (lc) return Lt;
  lc = 1;
  var u = Rs(),
    a = uf();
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
    (L(e, t), L(e + "Capture", t));
  }
  function L(e, t) {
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
    b = {},
    T = {};
  function D(e) {
    return g.call(T, e)
      ? !0
      : g.call(b, e)
        ? !1
        : F.test(e)
          ? (T[e] = !0)
          : ((b[e] = !0), !1);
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
  function ae(e, t, n, r) {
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
  function A(e, t, n, r, l, o, i) {
    ((this.acceptsBooleans = t === 2 || t === 3 || t === 4),
      (this.attributeName = r),
      (this.attributeNamespace = l),
      (this.mustUseProperty = n),
      (this.propertyName = e),
      (this.type = t),
      (this.sanitizeURL = o),
      (this.removeEmptyString = i));
  }
  var H = {};
  ("children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style"
    .split(" ")
    .forEach(function (e) {
      H[e] = new A(e, 0, !1, e, null, !1, !1);
    }),
    [
      ["acceptCharset", "accept-charset"],
      ["className", "class"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
    ].forEach(function (e) {
      var t = e[0];
      H[t] = new A(t, 1, !1, e[1], null, !1, !1);
    }),
    ["contentEditable", "draggable", "spellCheck", "value"].forEach(
      function (e) {
        H[e] = new A(e, 2, !1, e.toLowerCase(), null, !1, !1);
      },
    ),
    [
      "autoReverse",
      "externalResourcesRequired",
      "focusable",
      "preserveAlpha",
    ].forEach(function (e) {
      H[e] = new A(e, 2, !1, e, null, !1, !1);
    }),
    "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope"
      .split(" ")
      .forEach(function (e) {
        H[e] = new A(e, 3, !1, e.toLowerCase(), null, !1, !1);
      }),
    ["checked", "multiple", "muted", "selected"].forEach(function (e) {
      H[e] = new A(e, 3, !0, e, null, !1, !1);
    }),
    ["capture", "download"].forEach(function (e) {
      H[e] = new A(e, 4, !1, e, null, !1, !1);
    }),
    ["cols", "rows", "size", "span"].forEach(function (e) {
      H[e] = new A(e, 6, !1, e, null, !1, !1);
    }),
    ["rowSpan", "start"].forEach(function (e) {
      H[e] = new A(e, 5, !1, e.toLowerCase(), null, !1, !1);
    }));
  var Z = /[\-:]([a-z])/g;
  function ne(e) {
    return e[1].toUpperCase();
  }
  ("accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height"
    .split(" ")
    .forEach(function (e) {
      var t = e.replace(Z, ne);
      H[t] = new A(t, 1, !1, e, null, !1, !1);
    }),
    "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type"
      .split(" ")
      .forEach(function (e) {
        var t = e.replace(Z, ne);
        H[t] = new A(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
      }),
    ["xml:base", "xml:lang", "xml:space"].forEach(function (e) {
      var t = e.replace(Z, ne);
      H[t] = new A(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
    }),
    ["tabIndex", "crossOrigin"].forEach(function (e) {
      H[e] = new A(e, 1, !1, e.toLowerCase(), null, !1, !1);
    }),
    (H.xlinkHref = new A(
      "xlinkHref",
      1,
      !1,
      "xlink:href",
      "http://www.w3.org/1999/xlink",
      !0,
      !1,
    )),
    ["src", "href", "action", "formAction"].forEach(function (e) {
      H[e] = new A(e, 1, !1, e.toLowerCase(), null, !0, !0);
    }));
  function xe(e, t, n, r) {
    var l = H.hasOwnProperty(t) ? H[t] : null;
    (l !== null
      ? l.type !== 0
      : r ||
        !(2 < t.length) ||
        (t[0] !== "o" && t[0] !== "O") ||
        (t[1] !== "n" && t[1] !== "N")) &&
      (ae(t, n, l, r) && (n = null),
      r || l === null
        ? D(t) &&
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
  var q = u.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,
    oe = Symbol.for("react.element"),
    Oe = Symbol.for("react.portal"),
    be = Symbol.for("react.fragment"),
    re = Symbol.for("react.strict_mode"),
    Re = Symbol.for("react.profiler"),
    de = Symbol.for("react.provider"),
    pe = Symbol.for("react.context"),
    Te = Symbol.for("react.forward_ref"),
    me = Symbol.for("react.suspense"),
    De = Symbol.for("react.suspense_list"),
    Je = Symbol.for("react.memo"),
    R = Symbol.for("react.lazy"),
    ee = Symbol.for("react.offscreen"),
    z = Symbol.iterator;
  function V(e) {
    return e === null || typeof e != "object"
      ? null
      : ((e = (z && e[z]) || e["@@iterator"]),
        typeof e == "function" ? e : null);
  }
  var _ = Object.assign,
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
  var Q = !1;
  function te(e, t) {
    if (!e || Q) return "";
    Q = !0;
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
      ((Q = !1), (Error.prepareStackTrace = n));
    }
    return (e = e ? e.displayName || e.name : "") ? y(e) : "";
  }
  function ue(e) {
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
        return ((e = te(e.type, !1)), e);
      case 11:
        return ((e = te(e.type.render, !1)), e);
      case 1:
        return ((e = te(e.type, !0)), e);
      default:
        return "";
    }
  }
  function he(e) {
    if (e == null) return null;
    if (typeof e == "function") return e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case be:
        return "Fragment";
      case Oe:
        return "Portal";
      case Re:
        return "Profiler";
      case re:
        return "StrictMode";
      case me:
        return "Suspense";
      case De:
        return "SuspenseList";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case pe:
          return (e.displayName || "Context") + ".Consumer";
        case de:
          return (e._context.displayName || "Context") + ".Provider";
        case Te:
          var t = e.render;
          return (
            (e = e.displayName),
            e ||
              ((e = t.displayName || t.name || ""),
              (e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef")),
            e
          );
        case Je:
          return (
            (t = e.displayName || null),
            t !== null ? t : he(e.type) || "Memo"
          );
        case R:
          ((t = e._payload), (e = e._init));
          try {
            return he(e(t));
          } catch {}
      }
    return null;
  }
  function Ee(e) {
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
        return he(t);
      case 8:
        return t === re ? "StrictMode" : "Mode";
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
  function _e(e) {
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
  function $e(e) {
    var t = e.type;
    return (
      (e = e.nodeName) &&
      e.toLowerCase() === "input" &&
      (t === "checkbox" || t === "radio")
    );
  }
  function ve(e) {
    var t = $e(e) ? "checked" : "value",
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
  function et(e) {
    e._valueTracker || (e._valueTracker = ve(e));
  }
  function Ye(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(),
      r = "";
    return (
      e && (r = $e(e) ? (e.checked ? "true" : "false") : e.value),
      (e = r),
      e !== n ? (t.setValue(e), !0) : !1
    );
  }
  function Ae(e) {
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
  function Ve(e, t) {
    var n = t.checked;
    return _({}, t, {
      defaultChecked: void 0,
      defaultValue: void 0,
      value: void 0,
      checked: n ?? e._wrapperState.initialChecked,
    });
  }
  function ht(e, t) {
    var n = t.defaultValue == null ? "" : t.defaultValue,
      r = t.checked != null ? t.checked : t.defaultChecked;
    ((n = _e(t.value != null ? t.value : n)),
      (e._wrapperState = {
        initialChecked: r,
        initialValue: n,
        controlled:
          t.type === "checkbox" || t.type === "radio"
            ? t.checked != null
            : t.value != null,
      }));
  }
  function wt(e, t) {
    ((t = t.checked), t != null && xe(e, "checked", t, !1));
  }
  function Pe(e, t) {
    wt(e, t);
    var n = _e(t.value),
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
      ? ge(e, t.type, n)
      : t.hasOwnProperty("defaultValue") && ge(e, t.type, _e(t.defaultValue)),
      t.checked == null &&
        t.defaultChecked != null &&
        (e.defaultChecked = !!t.defaultChecked));
  }
  function Ht(e, t, n) {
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
  function ge(e, t, n) {
    (t !== "number" || Ae(e.ownerDocument) !== e) &&
      (n == null
        ? (e.defaultValue = "" + e._wrapperState.initialValue)
        : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
  }
  var vt = Array.isArray;
  function kt(e, t, n, r) {
    if (((e = e.options), t)) {
      t = {};
      for (var l = 0; l < n.length; l++) t["$" + n[l]] = !0;
      for (n = 0; n < e.length; n++)
        ((l = t.hasOwnProperty("$" + e[n].value)),
          e[n].selected !== l && (e[n].selected = l),
          l && r && (e[n].defaultSelected = !0));
    } else {
      for (n = "" + _e(n), t = null, l = 0; l < e.length; l++) {
        if (e[l].value === n) {
          ((e[l].selected = !0), r && (e[l].defaultSelected = !0));
          return;
        }
        t !== null || e[l].disabled || (t = e[l]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Jt(e, t) {
    if (t.dangerouslySetInnerHTML != null) throw Error(d(91));
    return _({}, t, {
      value: void 0,
      defaultValue: void 0,
      children: "" + e._wrapperState.initialValue,
    });
  }
  function dn(e, t) {
    var n = t.value;
    if (n == null) {
      if (((n = t.children), (t = t.defaultValue), n != null)) {
        if (t != null) throw Error(d(92));
        if (vt(n)) {
          if (1 < n.length) throw Error(d(93));
          n = n[0];
        }
        t = n;
      }
      (t == null && (t = ""), (n = t));
    }
    e._wrapperState = { initialValue: _e(n) };
  }
  function fn(e, t) {
    var n = _e(t.value),
      r = _e(t.defaultValue);
    (n != null &&
      ((n = "" + n),
      n !== e.value && (e.value = n),
      t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)),
      r != null && (e.defaultValue = "" + r));
  }
  function pn(e) {
    var t = e.textContent;
    t === e._wrapperState.initialValue &&
      t !== "" &&
      t !== null &&
      (e.value = t);
  }
  function rr(e) {
    switch (e) {
      case "svg":
        return "http://www.w3.org/2000/svg";
      case "math":
        return "http://www.w3.org/1998/Math/MathML";
      default:
        return "http://www.w3.org/1999/xhtml";
    }
  }
  function Dn(e, t) {
    return e == null || e === "http://www.w3.org/1999/xhtml"
      ? rr(t)
      : e === "http://www.w3.org/2000/svg" && t === "foreignObject"
        ? "http://www.w3.org/1999/xhtml"
        : e;
  }
  var Wt,
    lr = (function (e) {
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
          Wt = Wt || document.createElement("div"),
            Wt.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>",
            t = Wt.firstChild;
          e.firstChild;
        )
          e.removeChild(e.firstChild);
        for (; t.firstChild;) e.appendChild(t.firstChild);
      }
    });
  function jn(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var mn = {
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
    Fn = ["Webkit", "ms", "Moz", "O"];
  Object.keys(mn).forEach(function (e) {
    Fn.forEach(function (t) {
      ((t = t + e.charAt(0).toUpperCase() + e.substring(1)), (mn[t] = mn[e]));
    });
  });
  function en(e, t, n) {
    return t == null || typeof t == "boolean" || t === ""
      ? ""
      : n || typeof t != "number" || t === 0 || (mn.hasOwnProperty(e) && mn[e])
        ? ("" + t).trim()
        : t + "px";
  }
  function Yr(e, t) {
    e = e.style;
    for (var n in t)
      if (t.hasOwnProperty(n)) {
        var r = n.indexOf("--") === 0,
          l = en(n, t[n], r);
        (n === "float" && (n = "cssFloat"),
          r ? e.setProperty(n, l) : (e[n] = l));
      }
  }
  var hn = _(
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
  function tn(e, t) {
    if (t) {
      if (hn[e] && (t.children != null || t.dangerouslySetInnerHTML != null))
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
  function Dt(e, t) {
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
  var An = null;
  function On(e) {
    return (
      (e = e.target || e.srcElement || window),
      e.correspondingUseElement && (e = e.correspondingUseElement),
      e.nodeType === 3 ? e.parentNode : e
    );
  }
  var Cn = null,
    vn = null,
    $n = null;
  function Ol(e) {
    if ((e = Nl(e))) {
      if (typeof Cn != "function") throw Error(d(280));
      var t = e.stateNode;
      t && ((t = lo(t)), Cn(e.stateNode, e.type, t));
    }
  }
  function $l(e) {
    vn ? ($n ? $n.push(e) : ($n = [e])) : (vn = e);
  }
  function Qr() {
    if (vn) {
      var e = vn,
        t = $n;
      if ((($n = vn = null), Ol(e), t)) for (e = 0; e < t.length; e++) Ol(t[e]);
    }
  }
  function Ul(e, t) {
    return e(t);
  }
  function Kr() {}
  var Gr = !1;
  function gn(e, t, n) {
    if (Gr) return e(t, n);
    Gr = !0;
    try {
      return Ul(e, t, n);
    } finally {
      ((Gr = !1), (vn !== null || $n !== null) && (Kr(), Qr()));
    }
  }
  function or(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var r = lo(n);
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
  var xr = !1;
  if ($)
    try {
      var Mn = {};
      (Object.defineProperty(Mn, "passive", {
        get: function () {
          xr = !0;
        },
      }),
        window.addEventListener("test", Mn, Mn),
        window.removeEventListener("test", Mn, Mn));
    } catch {
      xr = !1;
    }
  function Bo(e, t, n, r, l, o, i, f, p) {
    var k = Array.prototype.slice.call(arguments, 3);
    try {
      t.apply(n, k);
    } catch (E) {
      this.onError(E);
    }
  }
  var ir = !1,
    wr = null,
    kr = !1,
    Zr = null,
    Xo = {
      onError: function (e) {
        ((ir = !0), (wr = e));
      },
    };
  function Yo(e, t, n, r, l, o, i, f, p) {
    ((ir = !1), (wr = null), Bo.apply(Xo, arguments));
  }
  function qr(e, t, n, r, l, o, i, f, p) {
    if ((Yo.apply(this, arguments), ir)) {
      if (ir) {
        var k = wr;
        ((ir = !1), (wr = null));
      } else throw Error(d(198));
      kr || ((kr = !0), (Zr = k));
    }
  }
  function nn(e) {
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
  function Jr(e) {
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
  function el(e) {
    if (nn(e) !== e) throw Error(d(188));
  }
  function Hl(e) {
    var t = e.alternate;
    if (!t) {
      if (((t = nn(e)), t === null)) throw Error(d(188));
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
          if (o === n) return (el(l), e);
          if (o === r) return (el(l), t);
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
  function tl(e) {
    return ((e = Hl(e)), e !== null ? nl(e) : null);
  }
  function nl(e) {
    if (e.tag === 5 || e.tag === 6) return e;
    for (e = e.child; e !== null;) {
      var t = nl(e);
      if (t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  var rl = a.unstable_scheduleCallback,
    ll = a.unstable_cancelCallback,
    Wl = a.unstable_shouldYield,
    N = a.unstable_requestPaint,
    j = a.unstable_now,
    O = a.unstable_getCurrentPriorityLevel,
    le = a.unstable_ImmediatePriority,
    B = a.unstable_UserBlockingPriority,
    Se = a.unstable_NormalPriority,
    ze = a.unstable_LowPriority,
    ce = a.unstable_IdlePriority,
    Ze = null,
    ye = null;
  function Ue(e) {
    if (ye && typeof ye.onCommitFiberRoot == "function")
      try {
        ye.onCommitFiberRoot(Ze, e, void 0, (e.current.flags & 128) === 128);
      } catch {}
  }
  var Ie = Math.clz32 ? Math.clz32 : we,
    J = Math.log,
    ke = Math.LN2;
  function we(e) {
    return ((e >>>= 0), e === 0 ? 32 : (31 - ((J(e) / ke) | 0)) | 0);
  }
  var He = 64,
    Qe = 4194304;
  function it(e) {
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
  function tt(e, t) {
    var n = e.pendingLanes;
    if (n === 0) return 0;
    var r = 0,
      l = e.suspendedLanes,
      o = e.pingedLanes,
      i = n & 268435455;
    if (i !== 0) {
      var f = i & ~l;
      f !== 0 ? (r = it(f)) : ((o &= i), o !== 0 && (r = it(o)));
    } else ((i = n & ~l), i !== 0 ? (r = it(i)) : o !== 0 && (r = it(o)));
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
        ((n = 31 - Ie(t)), (l = 1 << n), (r |= e[n]), (t &= ~l));
    return r;
  }
  function Mt(e, t) {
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
  function dt(e, t) {
    for (
      var n = e.suspendedLanes,
        r = e.pingedLanes,
        l = e.expirationTimes,
        o = e.pendingLanes;
      0 < o;
    ) {
      var i = 31 - Ie(o),
        f = 1 << i,
        p = l[i];
      (p === -1
        ? ((f & n) === 0 || (f & r) !== 0) && (l[i] = Mt(f, t))
        : p <= t && (e.expiredLanes |= f),
        (o &= ~f));
    }
  }
  function Ce(e) {
    return (
      (e = e.pendingLanes & -1073741825),
      e !== 0 ? e : e & 1073741824 ? 1073741824 : 0
    );
  }
  function Be() {
    var e = He;
    return ((He <<= 1), (He & 4194240) === 0 && (He = 64), e);
  }
  function Ft(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Tt(e, t, n) {
    ((e.pendingLanes |= t),
      t !== 536870912 && ((e.suspendedLanes = 0), (e.pingedLanes = 0)),
      (e = e.eventTimes),
      (t = 31 - Ie(t)),
      (e[t] = n));
  }
  function Vt(e, t) {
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
      var l = 31 - Ie(n),
        o = 1 << l;
      ((t[l] = 0), (r[l] = -1), (e[l] = -1), (n &= ~o));
    }
  }
  function We(e, t) {
    var n = (e.entangledLanes |= t);
    for (e = e.entanglements; n;) {
      var r = 31 - Ie(n),
        l = 1 << r;
      ((l & t) | (e[r] & t) && (e[r] |= t), (n &= ~l));
    }
  }
  var je = 0;
  function ol(e) {
    return (
      (e &= -e),
      1 < e ? (4 < e ? ((e & 268435455) !== 0 ? 16 : 536870912) : 4) : 1
    );
  }
  var rn,
    lt,
    gt,
    yn,
    Sr,
    il = !1,
    En = [],
    xn = null,
    Bt = null,
    Xt = null,
    sl = new Map(),
    al = new Map(),
    Un = [],
    Mc =
      "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(
        " ",
      );
  function Ls(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        xn = null;
        break;
      case "dragenter":
      case "dragleave":
        Bt = null;
        break;
      case "mouseover":
      case "mouseout":
        Xt = null;
        break;
      case "pointerover":
      case "pointerout":
        sl.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        al.delete(t.pointerId);
    }
  }
  function ul(e, t, n, r, l, o) {
    return e === null || e.nativeEvent !== o
      ? ((e = {
          blockedOn: t,
          domEventName: n,
          eventSystemFlags: r,
          nativeEvent: o,
          targetContainers: [l],
        }),
        t !== null && ((t = Nl(t)), t !== null && lt(t)),
        e)
      : ((e.eventSystemFlags |= r),
        (t = e.targetContainers),
        l !== null && t.indexOf(l) === -1 && t.push(l),
        e);
  }
  function Ec(e, t, n, r, l) {
    switch (t) {
      case "focusin":
        return ((xn = ul(xn, e, t, n, r, l)), !0);
      case "dragenter":
        return ((Bt = ul(Bt, e, t, n, r, l)), !0);
      case "mouseover":
        return ((Xt = ul(Xt, e, t, n, r, l)), !0);
      case "pointerover":
        var o = l.pointerId;
        return (sl.set(o, ul(sl.get(o) || null, e, t, n, r, l)), !0);
      case "gotpointercapture":
        return (
          (o = l.pointerId),
          al.set(o, ul(al.get(o) || null, e, t, n, r, l)),
          !0
        );
    }
    return !1;
  }
  function Ds(e) {
    var t = sr(e.target);
    if (t !== null) {
      var n = nn(t);
      if (n !== null) {
        if (((t = n.tag), t === 13)) {
          if (((t = Jr(n)), t !== null)) {
            ((e.blockedOn = t),
              Sr(e.priority, function () {
                gt(n);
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
  function Vl(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length;) {
      var n = Ko(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var r = new n.constructor(n.type, n);
        ((An = r), n.target.dispatchEvent(r), (An = null));
      } else return ((t = Nl(n)), t !== null && lt(t), (e.blockedOn = n), !1);
      t.shift();
    }
    return !0;
  }
  function Fs(e, t, n) {
    Vl(e) && n.delete(t);
  }
  function bc() {
    ((il = !1),
      xn !== null && Vl(xn) && (xn = null),
      Bt !== null && Vl(Bt) && (Bt = null),
      Xt !== null && Vl(Xt) && (Xt = null),
      sl.forEach(Fs),
      al.forEach(Fs));
  }
  function cl(e, t) {
    e.blockedOn === t &&
      ((e.blockedOn = null),
      il ||
        ((il = !0),
        a.unstable_scheduleCallback(a.unstable_NormalPriority, bc)));
  }
  function dl(e) {
    function t(l) {
      return cl(l, e);
    }
    if (0 < En.length) {
      cl(En[0], e);
      for (var n = 1; n < En.length; n++) {
        var r = En[n];
        r.blockedOn === e && (r.blockedOn = null);
      }
    }
    for (
      xn !== null && cl(xn, e),
        Bt !== null && cl(Bt, e),
        Xt !== null && cl(Xt, e),
        sl.forEach(t),
        al.forEach(t),
        n = 0;
      n < Un.length;
      n++
    )
      ((r = Un[n]), r.blockedOn === e && (r.blockedOn = null));
    for (; 0 < Un.length && ((n = Un[0]), n.blockedOn === null);)
      (Ds(n), n.blockedOn === null && Un.shift());
  }
  var Nr = q.ReactCurrentBatchConfig,
    Bl = !0;
  function Tc(e, t, n, r) {
    var l = je,
      o = Nr.transition;
    Nr.transition = null;
    try {
      ((je = 1), Qo(e, t, n, r));
    } finally {
      ((je = l), (Nr.transition = o));
    }
  }
  function Pc(e, t, n, r) {
    var l = je,
      o = Nr.transition;
    Nr.transition = null;
    try {
      ((je = 4), Qo(e, t, n, r));
    } finally {
      ((je = l), (Nr.transition = o));
    }
  }
  function Qo(e, t, n, r) {
    if (Bl) {
      var l = Ko(e, t, n, r);
      if (l === null) (fi(e, t, r, Xl, n), Ls(e, r));
      else if (Ec(l, e, t, n, r)) r.stopPropagation();
      else if ((Ls(e, r), t & 4 && -1 < Mc.indexOf(e))) {
        for (; l !== null;) {
          var o = Nl(l);
          if (
            (o !== null && rn(o),
            (o = Ko(e, t, n, r)),
            o === null && fi(e, t, r, Xl, n),
            o === l)
          )
            break;
          l = o;
        }
        l !== null && r.stopPropagation();
      } else fi(e, t, r, null, n);
    }
  }
  var Xl = null;
  function Ko(e, t, n, r) {
    if (((Xl = null), (e = On(r)), (e = sr(e)), e !== null))
      if (((t = nn(e)), t === null)) e = null;
      else if (((n = t.tag), n === 13)) {
        if (((e = Jr(t)), e !== null)) return e;
        e = null;
      } else if (n === 3) {
        if (t.stateNode.current.memoizedState.isDehydrated)
          return t.tag === 3 ? t.stateNode.containerInfo : null;
        e = null;
      } else t !== e && (e = null);
    return ((Xl = e), null);
  }
  function As(e) {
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
        switch (O()) {
          case le:
            return 1;
          case B:
            return 4;
          case Se:
          case ze:
            return 16;
          case ce:
            return 536870912;
          default:
            return 16;
        }
      default:
        return 16;
    }
  }
  var Hn = null,
    Go = null,
    Yl = null;
  function Os() {
    if (Yl) return Yl;
    var e,
      t = Go,
      n = t.length,
      r,
      l = "value" in Hn ? Hn.value : Hn.textContent,
      o = l.length;
    for (e = 0; e < n && t[e] === l[e]; e++);
    var i = n - e;
    for (r = 1; r <= i && t[n - r] === l[o - r]; r++);
    return (Yl = l.slice(e, 1 < r ? 1 - r : void 0));
  }
  function Ql(e) {
    var t = e.keyCode;
    return (
      "charCode" in e
        ? ((e = e.charCode), e === 0 && t === 13 && (e = 13))
        : (e = t),
      e === 10 && (e = 13),
      32 <= e || e === 13 ? e : 0
    );
  }
  function Kl() {
    return !0;
  }
  function $s() {
    return !1;
  }
  function At(e) {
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
          ? Kl
          : $s),
        (this.isPropagationStopped = $s),
        this
      );
    }
    return (
      _(t.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var n = this.nativeEvent;
          n &&
            (n.preventDefault
              ? n.preventDefault()
              : typeof n.returnValue != "unknown" && (n.returnValue = !1),
            (this.isDefaultPrevented = Kl));
        },
        stopPropagation: function () {
          var n = this.nativeEvent;
          n &&
            (n.stopPropagation
              ? n.stopPropagation()
              : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0),
            (this.isPropagationStopped = Kl));
        },
        persist: function () {},
        isPersistent: Kl,
      }),
      t
    );
  }
  var jr = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (e) {
        return e.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    Zo = At(jr),
    fl = _({}, jr, { view: 0, detail: 0 }),
    zc = At(fl),
    qo,
    Jo,
    pl,
    Gl = _({}, fl, {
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
      getModifierState: ti,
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
          : (e !== pl &&
              (pl && e.type === "mousemove"
                ? ((qo = e.screenX - pl.screenX), (Jo = e.screenY - pl.screenY))
                : (Jo = qo = 0),
              (pl = e)),
            qo);
      },
      movementY: function (e) {
        return "movementY" in e ? e.movementY : Jo;
      },
    }),
    Us = At(Gl),
    Rc = _({}, Gl, { dataTransfer: 0 }),
    _c = At(Rc),
    Ic = _({}, fl, { relatedTarget: 0 }),
    ei = At(Ic),
    Lc = _({}, jr, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Dc = At(Lc),
    Fc = _({}, jr, {
      clipboardData: function (e) {
        return "clipboardData" in e ? e.clipboardData : window.clipboardData;
      },
    }),
    Ac = At(Fc),
    Oc = _({}, jr, { data: 0 }),
    Hs = At(Oc),
    $c = {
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
    Uc = {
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
    Hc = {
      Alt: "altKey",
      Control: "ctrlKey",
      Meta: "metaKey",
      Shift: "shiftKey",
    };
  function Wc(e) {
    var t = this.nativeEvent;
    return t.getModifierState
      ? t.getModifierState(e)
      : (e = Hc[e])
        ? !!t[e]
        : !1;
  }
  function ti() {
    return Wc;
  }
  var Vc = _({}, fl, {
      key: function (e) {
        if (e.key) {
          var t = $c[e.key] || e.key;
          if (t !== "Unidentified") return t;
        }
        return e.type === "keypress"
          ? ((e = Ql(e)), e === 13 ? "Enter" : String.fromCharCode(e))
          : e.type === "keydown" || e.type === "keyup"
            ? Uc[e.keyCode] || "Unidentified"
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
      getModifierState: ti,
      charCode: function (e) {
        return e.type === "keypress" ? Ql(e) : 0;
      },
      keyCode: function (e) {
        return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
      },
      which: function (e) {
        return e.type === "keypress"
          ? Ql(e)
          : e.type === "keydown" || e.type === "keyup"
            ? e.keyCode
            : 0;
      },
    }),
    Bc = At(Vc),
    Xc = _({}, Gl, {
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
    Ws = At(Xc),
    Yc = _({}, fl, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: ti,
    }),
    Qc = At(Yc),
    Kc = _({}, jr, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Gc = At(Kc),
    Zc = _({}, Gl, {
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
    qc = At(Zc),
    Jc = [9, 13, 27, 32],
    ni = $ && "CompositionEvent" in window,
    ml = null;
  $ && "documentMode" in document && (ml = document.documentMode);
  var ed = $ && "TextEvent" in window && !ml,
    Vs = $ && (!ni || (ml && 8 < ml && 11 >= ml)),
    Bs = " ",
    Xs = !1;
  function Ys(e, t) {
    switch (e) {
      case "keyup":
        return Jc.indexOf(t.keyCode) !== -1;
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
  function Qs(e) {
    return (
      (e = e.detail),
      typeof e == "object" && "data" in e ? e.data : null
    );
  }
  var Cr = !1;
  function td(e, t) {
    switch (e) {
      case "compositionend":
        return Qs(t);
      case "keypress":
        return t.which !== 32 ? null : ((Xs = !0), Bs);
      case "textInput":
        return ((e = t.data), e === Bs && Xs ? null : e);
      default:
        return null;
    }
  }
  function nd(e, t) {
    if (Cr)
      return e === "compositionend" || (!ni && Ys(e, t))
        ? ((e = Os()), (Yl = Go = Hn = null), (Cr = !1), e)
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
        return Vs && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var rd = {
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
  function Ks(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!rd[e.type] : t === "textarea";
  }
  function Gs(e, t, n, r) {
    ($l(r),
      (t = to(t, "onChange")),
      0 < t.length &&
        ((n = new Zo("onChange", "change", null, n, r)),
        e.push({ event: n, listeners: t })));
  }
  var hl = null,
    vl = null;
  function ld(e) {
    ma(e, 0);
  }
  function Zl(e) {
    var t = Pr(e);
    if (Ye(t)) return e;
  }
  function od(e, t) {
    if (e === "change") return t;
  }
  var Zs = !1;
  if ($) {
    var ri;
    if ($) {
      var li = "oninput" in document;
      if (!li) {
        var qs = document.createElement("div");
        (qs.setAttribute("oninput", "return;"),
          (li = typeof qs.oninput == "function"));
      }
      ri = li;
    } else ri = !1;
    Zs = ri && (!document.documentMode || 9 < document.documentMode);
  }
  function Js() {
    hl && (hl.detachEvent("onpropertychange", ea), (vl = hl = null));
  }
  function ea(e) {
    if (e.propertyName === "value" && Zl(vl)) {
      var t = [];
      (Gs(t, vl, e, On(e)), gn(ld, t));
    }
  }
  function id(e, t, n) {
    e === "focusin"
      ? (Js(), (hl = t), (vl = n), hl.attachEvent("onpropertychange", ea))
      : e === "focusout" && Js();
  }
  function sd(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Zl(vl);
  }
  function ad(e, t) {
    if (e === "click") return Zl(t);
  }
  function ud(e, t) {
    if (e === "input" || e === "change") return Zl(t);
  }
  function cd(e, t) {
    return (e === t && (e !== 0 || 1 / e === 1 / t)) || (e !== e && t !== t);
  }
  var ln = typeof Object.is == "function" ? Object.is : cd;
  function gl(e, t) {
    if (ln(e, t)) return !0;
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
      if (!g.call(t, l) || !ln(e[l], t[l])) return !1;
    }
    return !0;
  }
  function ta(e) {
    for (; e && e.firstChild;) e = e.firstChild;
    return e;
  }
  function na(e, t) {
    var n = ta(e);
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
      n = ta(n);
    }
  }
  function ra(e, t) {
    return e && t
      ? e === t
        ? !0
        : e && e.nodeType === 3
          ? !1
          : t && t.nodeType === 3
            ? ra(e, t.parentNode)
            : "contains" in e
              ? e.contains(t)
              : e.compareDocumentPosition
                ? !!(e.compareDocumentPosition(t) & 16)
                : !1
      : !1;
  }
  function la() {
    for (var e = window, t = Ae(); t instanceof e.HTMLIFrameElement;) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = Ae(e.document);
    }
    return t;
  }
  function oi(e) {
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
  function dd(e) {
    var t = la(),
      n = e.focusedElem,
      r = e.selectionRange;
    if (
      t !== n &&
      n &&
      n.ownerDocument &&
      ra(n.ownerDocument.documentElement, n)
    ) {
      if (r !== null && oi(n)) {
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
            (l = na(n, o)));
          var i = na(n, r);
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
  var fd = $ && "documentMode" in document && 11 >= document.documentMode,
    Mr = null,
    ii = null,
    yl = null,
    si = !1;
  function oa(e, t, n) {
    var r =
      n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    si ||
      Mr == null ||
      Mr !== Ae(r) ||
      ((r = Mr),
      "selectionStart" in r && oi(r)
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
      (yl && gl(yl, r)) ||
        ((yl = r),
        (r = to(ii, "onSelect")),
        0 < r.length &&
          ((t = new Zo("onSelect", "select", null, t, n)),
          e.push({ event: t, listeners: r }),
          (t.target = Mr))));
  }
  function ql(e, t) {
    var n = {};
    return (
      (n[e.toLowerCase()] = t.toLowerCase()),
      (n["Webkit" + e] = "webkit" + t),
      (n["Moz" + e] = "moz" + t),
      n
    );
  }
  var Er = {
      animationend: ql("Animation", "AnimationEnd"),
      animationiteration: ql("Animation", "AnimationIteration"),
      animationstart: ql("Animation", "AnimationStart"),
      transitionend: ql("Transition", "TransitionEnd"),
    },
    ai = {},
    ia = {};
  $ &&
    ((ia = document.createElement("div").style),
    "AnimationEvent" in window ||
      (delete Er.animationend.animation,
      delete Er.animationiteration.animation,
      delete Er.animationstart.animation),
    "TransitionEvent" in window || delete Er.transitionend.transition);
  function Jl(e) {
    if (ai[e]) return ai[e];
    if (!Er[e]) return e;
    var t = Er[e],
      n;
    for (n in t) if (t.hasOwnProperty(n) && n in ia) return (ai[e] = t[n]);
    return e;
  }
  var sa = Jl("animationend"),
    aa = Jl("animationiteration"),
    ua = Jl("animationstart"),
    ca = Jl("transitionend"),
    da = new Map(),
    fa =
      "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
        " ",
      );
  function Wn(e, t) {
    (da.set(e, t), h(t, [e]));
  }
  for (var ui = 0; ui < fa.length; ui++) {
    var ci = fa[ui],
      pd = ci.toLowerCase(),
      md = ci[0].toUpperCase() + ci.slice(1);
    Wn(pd, "on" + md);
  }
  (Wn(sa, "onAnimationEnd"),
    Wn(aa, "onAnimationIteration"),
    Wn(ua, "onAnimationStart"),
    Wn("dblclick", "onDoubleClick"),
    Wn("focusin", "onFocus"),
    Wn("focusout", "onBlur"),
    Wn(ca, "onTransitionEnd"),
    L("onMouseEnter", ["mouseout", "mouseover"]),
    L("onMouseLeave", ["mouseout", "mouseover"]),
    L("onPointerEnter", ["pointerout", "pointerover"]),
    L("onPointerLeave", ["pointerout", "pointerover"]),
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
  var xl =
      "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " ",
      ),
    hd = new Set(
      "cancel close invalid load scroll toggle".split(" ").concat(xl),
    );
  function pa(e, t, n) {
    var r = e.type || "unknown-event";
    ((e.currentTarget = n), qr(r, t, void 0, e), (e.currentTarget = null));
  }
  function ma(e, t) {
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
            (pa(l, f, k), (o = p));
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
            (pa(l, f, k), (o = p));
          }
      }
    }
    if (kr) throw ((e = Zr), (kr = !1), (Zr = null), e);
  }
  function Ke(e, t) {
    var n = t[yi];
    n === void 0 && (n = t[yi] = new Set());
    var r = e + "__bubble";
    n.has(r) || (ha(t, e, 2, !1), n.add(r));
  }
  function di(e, t, n) {
    var r = 0;
    (t && (r |= 4), ha(n, e, r, t));
  }
  var eo = "_reactListening" + Math.random().toString(36).slice(2);
  function wl(e) {
    if (!e[eo]) {
      ((e[eo] = !0),
        S.forEach(function (n) {
          n !== "selectionchange" && (hd.has(n) || di(n, !1, e), di(n, !0, e));
        }));
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[eo] || ((t[eo] = !0), di("selectionchange", !1, t));
    }
  }
  function ha(e, t, n, r) {
    switch (As(t)) {
      case 1:
        var l = Tc;
        break;
      case 4:
        l = Pc;
        break;
      default:
        l = Qo;
    }
    ((n = l.bind(null, t, n, e)),
      (l = void 0),
      !xr ||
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
  function fi(e, t, n, r, l) {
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
            if (((i = sr(f)), i === null)) return;
            if (((p = i.tag), p === 5 || p === 6)) {
              r = o = i;
              continue e;
            }
            f = f.parentNode;
          }
        }
        r = r.return;
      }
    gn(function () {
      var k = o,
        E = On(n),
        P = [];
      e: {
        var M = da.get(e);
        if (M !== void 0) {
          var U = Zo,
            Y = e;
          switch (e) {
            case "keypress":
              if (Ql(n) === 0) break e;
            case "keydown":
            case "keyup":
              U = Bc;
              break;
            case "focusin":
              ((Y = "focus"), (U = ei));
              break;
            case "focusout":
              ((Y = "blur"), (U = ei));
              break;
            case "beforeblur":
            case "afterblur":
              U = ei;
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
              U = Us;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              U = _c;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              U = Qc;
              break;
            case sa:
            case aa:
            case ua:
              U = Dc;
              break;
            case ca:
              U = Gc;
              break;
            case "scroll":
              U = zc;
              break;
            case "wheel":
              U = qc;
              break;
            case "copy":
            case "cut":
            case "paste":
              U = Ac;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              U = Ws;
          }
          var K = (t & 4) !== 0,
            st = !K && e === "scroll",
            x = K ? (M !== null ? M + "Capture" : null) : M;
          K = [];
          for (var m = k, w; m !== null;) {
            w = m;
            var I = w.stateNode;
            if (
              (w.tag === 5 &&
                I !== null &&
                ((w = I),
                x !== null &&
                  ((I = or(m, x)), I != null && K.push(kl(m, I, w)))),
              st)
            )
              break;
            m = m.return;
          }
          0 < K.length &&
            ((M = new U(M, Y, null, n, E)), P.push({ event: M, listeners: K }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (
            ((M = e === "mouseover" || e === "pointerover"),
            (U = e === "mouseout" || e === "pointerout"),
            M &&
              n !== An &&
              (Y = n.relatedTarget || n.fromElement) &&
              (sr(Y) || Y[bn]))
          )
            break e;
          if (
            (U || M) &&
            ((M =
              E.window === E
                ? E
                : (M = E.ownerDocument)
                  ? M.defaultView || M.parentWindow
                  : window),
            U
              ? ((Y = n.relatedTarget || n.toElement),
                (U = k),
                (Y = Y ? sr(Y) : null),
                Y !== null &&
                  ((st = nn(Y)), Y !== st || (Y.tag !== 5 && Y.tag !== 6)) &&
                  (Y = null))
              : ((U = null), (Y = k)),
            U !== Y)
          ) {
            if (
              ((K = Us),
              (I = "onMouseLeave"),
              (x = "onMouseEnter"),
              (m = "mouse"),
              (e === "pointerout" || e === "pointerover") &&
                ((K = Ws),
                (I = "onPointerLeave"),
                (x = "onPointerEnter"),
                (m = "pointer")),
              (st = U == null ? M : Pr(U)),
              (w = Y == null ? M : Pr(Y)),
              (M = new K(I, m + "leave", U, n, E)),
              (M.target = st),
              (M.relatedTarget = w),
              (I = null),
              sr(E) === k &&
                ((K = new K(x, m + "enter", Y, n, E)),
                (K.target = w),
                (K.relatedTarget = st),
                (I = K)),
              (st = I),
              U && Y)
            )
              t: {
                for (K = U, x = Y, m = 0, w = K; w; w = br(w)) m++;
                for (w = 0, I = x; I; I = br(I)) w++;
                for (; 0 < m - w;) ((K = br(K)), m--);
                for (; 0 < w - m;) ((x = br(x)), w--);
                for (; m--;) {
                  if (K === x || (x !== null && K === x.alternate)) break t;
                  ((K = br(K)), (x = br(x)));
                }
                K = null;
              }
            else K = null;
            (U !== null && va(P, M, U, K, !1),
              Y !== null && st !== null && va(P, st, Y, K, !0));
          }
        }
        e: {
          if (
            ((M = k ? Pr(k) : window),
            (U = M.nodeName && M.nodeName.toLowerCase()),
            U === "select" || (U === "input" && M.type === "file"))
          )
            var G = od;
          else if (Ks(M))
            if (Zs) G = ud;
            else {
              G = sd;
              var ie = id;
            }
          else
            (U = M.nodeName) &&
              U.toLowerCase() === "input" &&
              (M.type === "checkbox" || M.type === "radio") &&
              (G = ad);
          if (G && (G = G(e, k))) {
            Gs(P, G, n, E);
            break e;
          }
          (ie && ie(e, M, k),
            e === "focusout" &&
              (ie = M._wrapperState) &&
              ie.controlled &&
              M.type === "number" &&
              ge(M, "number", M.value));
        }
        switch (((ie = k ? Pr(k) : window), e)) {
          case "focusin":
            (Ks(ie) || ie.contentEditable === "true") &&
              ((Mr = ie), (ii = k), (yl = null));
            break;
          case "focusout":
            yl = ii = Mr = null;
            break;
          case "mousedown":
            si = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            ((si = !1), oa(P, n, E));
            break;
          case "selectionchange":
            if (fd) break;
          case "keydown":
          case "keyup":
            oa(P, n, E);
        }
        var se;
        if (ni)
          e: {
            switch (e) {
              case "compositionstart":
                var fe = "onCompositionStart";
                break e;
              case "compositionend":
                fe = "onCompositionEnd";
                break e;
              case "compositionupdate":
                fe = "onCompositionUpdate";
                break e;
            }
            fe = void 0;
          }
        else
          Cr
            ? Ys(e, n) && (fe = "onCompositionEnd")
            : e === "keydown" &&
              n.keyCode === 229 &&
              (fe = "onCompositionStart");
        (fe &&
          (Vs &&
            n.locale !== "ko" &&
            (Cr || fe !== "onCompositionStart"
              ? fe === "onCompositionEnd" && Cr && (se = Os())
              : ((Hn = E),
                (Go = "value" in Hn ? Hn.value : Hn.textContent),
                (Cr = !0))),
          (ie = to(k, fe)),
          0 < ie.length &&
            ((fe = new Hs(fe, e, null, n, E)),
            P.push({ event: fe, listeners: ie }),
            se
              ? (fe.data = se)
              : ((se = Qs(n)), se !== null && (fe.data = se)))),
          (se = ed ? td(e, n) : nd(e, n)) &&
            ((k = to(k, "onBeforeInput")),
            0 < k.length &&
              ((E = new Hs("onBeforeInput", "beforeinput", null, n, E)),
              P.push({ event: E, listeners: k }),
              (E.data = se))));
      }
      ma(P, t);
    });
  }
  function kl(e, t, n) {
    return { instance: e, listener: t, currentTarget: n };
  }
  function to(e, t) {
    for (var n = t + "Capture", r = []; e !== null;) {
      var l = e,
        o = l.stateNode;
      (l.tag === 5 &&
        o !== null &&
        ((l = o),
        (o = or(e, n)),
        o != null && r.unshift(kl(e, o, l)),
        (o = or(e, t)),
        o != null && r.push(kl(e, o, l))),
        (e = e.return));
    }
    return r;
  }
  function br(e) {
    if (e === null) return null;
    do e = e.return;
    while (e && e.tag !== 5);
    return e || null;
  }
  function va(e, t, n, r, l) {
    for (var o = t._reactName, i = []; n !== null && n !== r;) {
      var f = n,
        p = f.alternate,
        k = f.stateNode;
      if (p !== null && p === r) break;
      (f.tag === 5 &&
        k !== null &&
        ((f = k),
        l
          ? ((p = or(n, o)), p != null && i.unshift(kl(n, p, f)))
          : l || ((p = or(n, o)), p != null && i.push(kl(n, p, f)))),
        (n = n.return));
    }
    i.length !== 0 && e.push({ event: t, listeners: i });
  }
  var vd = /\r\n?/g,
    gd = /\u0000|\uFFFD/g;
  function ga(e) {
    return (typeof e == "string" ? e : "" + e)
      .replace(
        vd,
        `
`,
      )
      .replace(gd, "");
  }
  function no(e, t, n) {
    if (((t = ga(t)), ga(e) !== t && n)) throw Error(d(425));
  }
  function ro() {}
  var pi = null,
    mi = null;
  function hi(e, t) {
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
  var vi = typeof setTimeout == "function" ? setTimeout : void 0,
    yd = typeof clearTimeout == "function" ? clearTimeout : void 0,
    ya = typeof Promise == "function" ? Promise : void 0,
    xd =
      typeof queueMicrotask == "function"
        ? queueMicrotask
        : typeof ya < "u"
          ? function (e) {
              return ya.resolve(null).then(e).catch(wd);
            }
          : vi;
  function wd(e) {
    setTimeout(function () {
      throw e;
    });
  }
  function gi(e, t) {
    var n = t,
      r = 0;
    do {
      var l = n.nextSibling;
      if ((e.removeChild(n), l && l.nodeType === 8))
        if (((n = l.data), n === "/$")) {
          if (r === 0) {
            (e.removeChild(l), dl(t));
            return;
          }
          r--;
        } else (n !== "$" && n !== "$?" && n !== "$!") || r++;
      n = l;
    } while (n);
    dl(t);
  }
  function Vn(e) {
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
  function xa(e) {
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
  var Tr = Math.random().toString(36).slice(2),
    wn = "__reactFiber$" + Tr,
    Sl = "__reactProps$" + Tr,
    bn = "__reactContainer$" + Tr,
    yi = "__reactEvents$" + Tr,
    kd = "__reactListeners$" + Tr,
    Sd = "__reactHandles$" + Tr;
  function sr(e) {
    var t = e[wn];
    if (t) return t;
    for (var n = e.parentNode; n;) {
      if ((t = n[bn] || n[wn])) {
        if (
          ((n = t.alternate),
          t.child !== null || (n !== null && n.child !== null))
        )
          for (e = xa(e); e !== null;) {
            if ((n = e[wn])) return n;
            e = xa(e);
          }
        return t;
      }
      ((e = n), (n = e.parentNode));
    }
    return null;
  }
  function Nl(e) {
    return (
      (e = e[wn] || e[bn]),
      !e || (e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3)
        ? null
        : e
    );
  }
  function Pr(e) {
    if (e.tag === 5 || e.tag === 6) return e.stateNode;
    throw Error(d(33));
  }
  function lo(e) {
    return e[Sl] || null;
  }
  var xi = [],
    zr = -1;
  function Bn(e) {
    return { current: e };
  }
  function Ge(e) {
    0 > zr || ((e.current = xi[zr]), (xi[zr] = null), zr--);
  }
  function Xe(e, t) {
    (zr++, (xi[zr] = e.current), (e.current = t));
  }
  var Xn = {},
    St = Bn(Xn),
    Pt = Bn(!1),
    ar = Xn;
  function Rr(e, t) {
    var n = e.type.contextTypes;
    if (!n) return Xn;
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
  function zt(e) {
    return ((e = e.childContextTypes), e != null);
  }
  function oo() {
    (Ge(Pt), Ge(St));
  }
  function wa(e, t, n) {
    if (St.current !== Xn) throw Error(d(168));
    (Xe(St, t), Xe(Pt, n));
  }
  function ka(e, t, n) {
    var r = e.stateNode;
    if (((t = t.childContextTypes), typeof r.getChildContext != "function"))
      return n;
    r = r.getChildContext();
    for (var l in r) if (!(l in t)) throw Error(d(108, Ee(e) || "Unknown", l));
    return _({}, n, r);
  }
  function io(e) {
    return (
      (e =
        ((e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext) ||
        Xn),
      (ar = St.current),
      Xe(St, e),
      Xe(Pt, Pt.current),
      !0
    );
  }
  function Sa(e, t, n) {
    var r = e.stateNode;
    if (!r) throw Error(d(169));
    (n
      ? ((e = ka(e, t, ar)),
        (r.__reactInternalMemoizedMergedChildContext = e),
        Ge(Pt),
        Ge(St),
        Xe(St, e))
      : Ge(Pt),
      Xe(Pt, n));
  }
  var Tn = null,
    so = !1,
    wi = !1;
  function Na(e) {
    Tn === null ? (Tn = [e]) : Tn.push(e);
  }
  function Nd(e) {
    ((so = !0), Na(e));
  }
  function Yn() {
    if (!wi && Tn !== null) {
      wi = !0;
      var e = 0,
        t = je;
      try {
        var n = Tn;
        for (je = 1; e < n.length; e++) {
          var r = n[e];
          do r = r(!0);
          while (r !== null);
        }
        ((Tn = null), (so = !1));
      } catch (l) {
        throw (Tn !== null && (Tn = Tn.slice(e + 1)), rl(le, Yn), l);
      } finally {
        ((je = t), (wi = !1));
      }
    }
    return null;
  }
  var _r = [],
    Ir = 0,
    ao = null,
    uo = 0,
    Yt = [],
    Qt = 0,
    ur = null,
    Pn = 1,
    zn = "";
  function cr(e, t) {
    ((_r[Ir++] = uo), (_r[Ir++] = ao), (ao = e), (uo = t));
  }
  function ja(e, t, n) {
    ((Yt[Qt++] = Pn), (Yt[Qt++] = zn), (Yt[Qt++] = ur), (ur = e));
    var r = Pn;
    e = zn;
    var l = 32 - Ie(r) - 1;
    ((r &= ~(1 << l)), (n += 1));
    var o = 32 - Ie(t) + l;
    if (30 < o) {
      var i = l - (l % 5);
      ((o = (r & ((1 << i) - 1)).toString(32)),
        (r >>= i),
        (l -= i),
        (Pn = (1 << (32 - Ie(t) + l)) | (n << l) | r),
        (zn = o + e));
    } else ((Pn = (1 << o) | (n << l) | r), (zn = e));
  }
  function ki(e) {
    e.return !== null && (cr(e, 1), ja(e, 1, 0));
  }
  function Si(e) {
    for (; e === ao;)
      ((ao = _r[--Ir]), (_r[Ir] = null), (uo = _r[--Ir]), (_r[Ir] = null));
    for (; e === ur;)
      ((ur = Yt[--Qt]),
        (Yt[Qt] = null),
        (zn = Yt[--Qt]),
        (Yt[Qt] = null),
        (Pn = Yt[--Qt]),
        (Yt[Qt] = null));
  }
  var Ot = null,
    $t = null,
    qe = !1,
    on = null;
  function Ca(e, t) {
    var n = qt(5, null, null, 0);
    ((n.elementType = "DELETED"),
      (n.stateNode = t),
      (n.return = e),
      (t = e.deletions),
      t === null ? ((e.deletions = [n]), (e.flags |= 16)) : t.push(n));
  }
  function Ma(e, t) {
    switch (e.tag) {
      case 5:
        var n = e.type;
        return (
          (t =
            t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase()
              ? null
              : t),
          t !== null
            ? ((e.stateNode = t), (Ot = e), ($t = Vn(t.firstChild)), !0)
            : !1
        );
      case 6:
        return (
          (t = e.pendingProps === "" || t.nodeType !== 3 ? null : t),
          t !== null ? ((e.stateNode = t), (Ot = e), ($t = null), !0) : !1
        );
      case 13:
        return (
          (t = t.nodeType !== 8 ? null : t),
          t !== null
            ? ((n = ur !== null ? { id: Pn, overflow: zn } : null),
              (e.memoizedState = {
                dehydrated: t,
                treeContext: n,
                retryLane: 1073741824,
              }),
              (n = qt(18, null, null, 0)),
              (n.stateNode = t),
              (n.return = e),
              (e.child = n),
              (Ot = e),
              ($t = null),
              !0)
            : !1
        );
      default:
        return !1;
    }
  }
  function Ni(e) {
    return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
  }
  function ji(e) {
    if (qe) {
      var t = $t;
      if (t) {
        var n = t;
        if (!Ma(e, t)) {
          if (Ni(e)) throw Error(d(418));
          t = Vn(n.nextSibling);
          var r = Ot;
          t && Ma(e, t)
            ? Ca(r, n)
            : ((e.flags = (e.flags & -4097) | 2), (qe = !1), (Ot = e));
        }
      } else {
        if (Ni(e)) throw Error(d(418));
        ((e.flags = (e.flags & -4097) | 2), (qe = !1), (Ot = e));
      }
    }
  }
  function Ea(e) {
    for (
      e = e.return;
      e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13;
    )
      e = e.return;
    Ot = e;
  }
  function co(e) {
    if (e !== Ot) return !1;
    if (!qe) return (Ea(e), (qe = !0), !1);
    var t;
    if (
      ((t = e.tag !== 3) &&
        !(t = e.tag !== 5) &&
        ((t = e.type),
        (t = t !== "head" && t !== "body" && !hi(e.type, e.memoizedProps))),
      t && (t = $t))
    ) {
      if (Ni(e)) throw (ba(), Error(d(418)));
      for (; t;) (Ca(e, t), (t = Vn(t.nextSibling)));
    }
    if ((Ea(e), e.tag === 13)) {
      if (((e = e.memoizedState), (e = e !== null ? e.dehydrated : null), !e))
        throw Error(d(317));
      e: {
        for (e = e.nextSibling, t = 0; e;) {
          if (e.nodeType === 8) {
            var n = e.data;
            if (n === "/$") {
              if (t === 0) {
                $t = Vn(e.nextSibling);
                break e;
              }
              t--;
            } else (n !== "$" && n !== "$!" && n !== "$?") || t++;
          }
          e = e.nextSibling;
        }
        $t = null;
      }
    } else $t = Ot ? Vn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function ba() {
    for (var e = $t; e;) e = Vn(e.nextSibling);
  }
  function Lr() {
    (($t = Ot = null), (qe = !1));
  }
  function Ci(e) {
    on === null ? (on = [e]) : on.push(e);
  }
  var jd = q.ReactCurrentBatchConfig;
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
  function fo(e, t) {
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
  function Ta(e) {
    var t = e._init;
    return t(e._payload);
  }
  function Pa(e) {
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
      return ((x = tr(x, m)), (x.index = 0), (x.sibling = null), x);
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
    function f(x, m, w, I) {
      return m === null || m.tag !== 6
        ? ((m = vs(w, x.mode, I)), (m.return = x), m)
        : ((m = l(m, w)), (m.return = x), m);
    }
    function p(x, m, w, I) {
      var G = w.type;
      return G === be
        ? E(x, m, w.props.children, I, w.key)
        : m !== null &&
            (m.elementType === G ||
              (typeof G == "object" &&
                G !== null &&
                G.$$typeof === R &&
                Ta(G) === m.type))
          ? ((I = l(m, w.props)), (I.ref = jl(x, m, w)), (I.return = x), I)
          : ((I = Do(w.type, w.key, w.props, null, x.mode, I)),
            (I.ref = jl(x, m, w)),
            (I.return = x),
            I);
    }
    function k(x, m, w, I) {
      return m === null ||
        m.tag !== 4 ||
        m.stateNode.containerInfo !== w.containerInfo ||
        m.stateNode.implementation !== w.implementation
        ? ((m = gs(w, x.mode, I)), (m.return = x), m)
        : ((m = l(m, w.children || [])), (m.return = x), m);
    }
    function E(x, m, w, I, G) {
      return m === null || m.tag !== 7
        ? ((m = yr(w, x.mode, I, G)), (m.return = x), m)
        : ((m = l(m, w)), (m.return = x), m);
    }
    function P(x, m, w) {
      if ((typeof m == "string" && m !== "") || typeof m == "number")
        return ((m = vs("" + m, x.mode, w)), (m.return = x), m);
      if (typeof m == "object" && m !== null) {
        switch (m.$$typeof) {
          case oe:
            return (
              (w = Do(m.type, m.key, m.props, null, x.mode, w)),
              (w.ref = jl(x, null, m)),
              (w.return = x),
              w
            );
          case Oe:
            return ((m = gs(m, x.mode, w)), (m.return = x), m);
          case R:
            var I = m._init;
            return P(x, I(m._payload), w);
        }
        if (vt(m) || V(m))
          return ((m = yr(m, x.mode, w, null)), (m.return = x), m);
        fo(x, m);
      }
      return null;
    }
    function M(x, m, w, I) {
      var G = m !== null ? m.key : null;
      if ((typeof w == "string" && w !== "") || typeof w == "number")
        return G !== null ? null : f(x, m, "" + w, I);
      if (typeof w == "object" && w !== null) {
        switch (w.$$typeof) {
          case oe:
            return w.key === G ? p(x, m, w, I) : null;
          case Oe:
            return w.key === G ? k(x, m, w, I) : null;
          case R:
            return ((G = w._init), M(x, m, G(w._payload), I));
        }
        if (vt(w) || V(w)) return G !== null ? null : E(x, m, w, I, null);
        fo(x, w);
      }
      return null;
    }
    function U(x, m, w, I, G) {
      if ((typeof I == "string" && I !== "") || typeof I == "number")
        return ((x = x.get(w) || null), f(m, x, "" + I, G));
      if (typeof I == "object" && I !== null) {
        switch (I.$$typeof) {
          case oe:
            return (
              (x = x.get(I.key === null ? w : I.key) || null),
              p(m, x, I, G)
            );
          case Oe:
            return (
              (x = x.get(I.key === null ? w : I.key) || null),
              k(m, x, I, G)
            );
          case R:
            var ie = I._init;
            return U(x, m, w, ie(I._payload), G);
        }
        if (vt(I) || V(I)) return ((x = x.get(w) || null), E(m, x, I, G, null));
        fo(m, I);
      }
      return null;
    }
    function Y(x, m, w, I) {
      for (
        var G = null, ie = null, se = m, fe = (m = 0), mt = null;
        se !== null && fe < w.length;
        fe++
      ) {
        se.index > fe ? ((mt = se), (se = null)) : (mt = se.sibling);
        var Fe = M(x, se, w[fe], I);
        if (Fe === null) {
          se === null && (se = mt);
          break;
        }
        (e && se && Fe.alternate === null && t(x, se),
          (m = o(Fe, m, fe)),
          ie === null ? (G = Fe) : (ie.sibling = Fe),
          (ie = Fe),
          (se = mt));
      }
      if (fe === w.length) return (n(x, se), qe && cr(x, fe), G);
      if (se === null) {
        for (; fe < w.length; fe++)
          ((se = P(x, w[fe], I)),
            se !== null &&
              ((m = o(se, m, fe)),
              ie === null ? (G = se) : (ie.sibling = se),
              (ie = se)));
        return (qe && cr(x, fe), G);
      }
      for (se = r(x, se); fe < w.length; fe++)
        ((mt = U(se, x, fe, w[fe], I)),
          mt !== null &&
            (e &&
              mt.alternate !== null &&
              se.delete(mt.key === null ? fe : mt.key),
            (m = o(mt, m, fe)),
            ie === null ? (G = mt) : (ie.sibling = mt),
            (ie = mt)));
      return (
        e &&
          se.forEach(function (nr) {
            return t(x, nr);
          }),
        qe && cr(x, fe),
        G
      );
    }
    function K(x, m, w, I) {
      var G = V(w);
      if (typeof G != "function") throw Error(d(150));
      if (((w = G.call(w)), w == null)) throw Error(d(151));
      for (
        var ie = (G = null), se = m, fe = (m = 0), mt = null, Fe = w.next();
        se !== null && !Fe.done;
        fe++, Fe = w.next()
      ) {
        se.index > fe ? ((mt = se), (se = null)) : (mt = se.sibling);
        var nr = M(x, se, Fe.value, I);
        if (nr === null) {
          se === null && (se = mt);
          break;
        }
        (e && se && nr.alternate === null && t(x, se),
          (m = o(nr, m, fe)),
          ie === null ? (G = nr) : (ie.sibling = nr),
          (ie = nr),
          (se = mt));
      }
      if (Fe.done) return (n(x, se), qe && cr(x, fe), G);
      if (se === null) {
        for (; !Fe.done; fe++, Fe = w.next())
          ((Fe = P(x, Fe.value, I)),
            Fe !== null &&
              ((m = o(Fe, m, fe)),
              ie === null ? (G = Fe) : (ie.sibling = Fe),
              (ie = Fe)));
        return (qe && cr(x, fe), G);
      }
      for (se = r(x, se); !Fe.done; fe++, Fe = w.next())
        ((Fe = U(se, x, fe, Fe.value, I)),
          Fe !== null &&
            (e &&
              Fe.alternate !== null &&
              se.delete(Fe.key === null ? fe : Fe.key),
            (m = o(Fe, m, fe)),
            ie === null ? (G = Fe) : (ie.sibling = Fe),
            (ie = Fe)));
      return (
        e &&
          se.forEach(function (rf) {
            return t(x, rf);
          }),
        qe && cr(x, fe),
        G
      );
    }
    function st(x, m, w, I) {
      if (
        (typeof w == "object" &&
          w !== null &&
          w.type === be &&
          w.key === null &&
          (w = w.props.children),
        typeof w == "object" && w !== null)
      ) {
        switch (w.$$typeof) {
          case oe:
            e: {
              for (var G = w.key, ie = m; ie !== null;) {
                if (ie.key === G) {
                  if (((G = w.type), G === be)) {
                    if (ie.tag === 7) {
                      (n(x, ie.sibling),
                        (m = l(ie, w.props.children)),
                        (m.return = x),
                        (x = m));
                      break e;
                    }
                  } else if (
                    ie.elementType === G ||
                    (typeof G == "object" &&
                      G !== null &&
                      G.$$typeof === R &&
                      Ta(G) === ie.type)
                  ) {
                    (n(x, ie.sibling),
                      (m = l(ie, w.props)),
                      (m.ref = jl(x, ie, w)),
                      (m.return = x),
                      (x = m));
                    break e;
                  }
                  n(x, ie);
                  break;
                } else t(x, ie);
                ie = ie.sibling;
              }
              w.type === be
                ? ((m = yr(w.props.children, x.mode, I, w.key)),
                  (m.return = x),
                  (x = m))
                : ((I = Do(w.type, w.key, w.props, null, x.mode, I)),
                  (I.ref = jl(x, m, w)),
                  (I.return = x),
                  (x = I));
            }
            return i(x);
          case Oe:
            e: {
              for (ie = w.key; m !== null;) {
                if (m.key === ie)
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
              ((m = gs(w, x.mode, I)), (m.return = x), (x = m));
            }
            return i(x);
          case R:
            return ((ie = w._init), st(x, m, ie(w._payload), I));
        }
        if (vt(w)) return Y(x, m, w, I);
        if (V(w)) return K(x, m, w, I);
        fo(x, w);
      }
      return (typeof w == "string" && w !== "") || typeof w == "number"
        ? ((w = "" + w),
          m !== null && m.tag === 6
            ? (n(x, m.sibling), (m = l(m, w)), (m.return = x), (x = m))
            : (n(x, m), (m = vs(w, x.mode, I)), (m.return = x), (x = m)),
          i(x))
        : n(x, m);
    }
    return st;
  }
  var Dr = Pa(!0),
    za = Pa(!1),
    po = Bn(null),
    mo = null,
    Fr = null,
    Mi = null;
  function Ei() {
    Mi = Fr = mo = null;
  }
  function bi(e) {
    var t = po.current;
    (Ge(po), (e._currentValue = t));
  }
  function Ti(e, t, n) {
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
  function Ar(e, t) {
    ((mo = e),
      (Mi = Fr = null),
      (e = e.dependencies),
      e !== null &&
        e.firstContext !== null &&
        ((e.lanes & t) !== 0 && (Rt = !0), (e.firstContext = null)));
  }
  function Kt(e) {
    var t = e._currentValue;
    if (Mi !== e)
      if (((e = { context: e, memoizedValue: t, next: null }), Fr === null)) {
        if (mo === null) throw Error(d(308));
        ((Fr = e), (mo.dependencies = { lanes: 0, firstContext: e }));
      } else Fr = Fr.next = e;
    return t;
  }
  var dr = null;
  function Pi(e) {
    dr === null ? (dr = [e]) : dr.push(e);
  }
  function Ra(e, t, n, r) {
    var l = t.interleaved;
    return (
      l === null ? ((n.next = n), Pi(t)) : ((n.next = l.next), (l.next = n)),
      (t.interleaved = n),
      Rn(e, r)
    );
  }
  function Rn(e, t) {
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
  var Qn = !1;
  function zi(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, interleaved: null, lanes: 0 },
      effects: null,
    };
  }
  function _a(e, t) {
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
  function _n(e, t) {
    return {
      eventTime: e,
      lane: t,
      tag: 0,
      payload: null,
      callback: null,
      next: null,
    };
  }
  function Kn(e, t, n) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (((r = r.shared), (Le & 2) !== 0)) {
      var l = r.pending;
      return (
        l === null ? (t.next = t) : ((t.next = l.next), (l.next = t)),
        (r.pending = t),
        Rn(e, n)
      );
    }
    return (
      (l = r.interleaved),
      l === null ? ((t.next = t), Pi(r)) : ((t.next = l.next), (l.next = t)),
      (r.interleaved = t),
      Rn(e, n)
    );
  }
  function ho(e, t, n) {
    if (
      ((t = t.updateQueue), t !== null && ((t = t.shared), (n & 4194240) !== 0))
    ) {
      var r = t.lanes;
      ((r &= e.pendingLanes), (n |= r), (t.lanes = n), We(e, n));
    }
  }
  function Ia(e, t) {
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
  function vo(e, t, n, r) {
    var l = e.updateQueue;
    Qn = !1;
    var o = l.firstBaseUpdate,
      i = l.lastBaseUpdate,
      f = l.shared.pending;
    if (f !== null) {
      l.shared.pending = null;
      var p = f,
        k = p.next;
      ((p.next = null), i === null ? (o = k) : (i.next = k), (i = p));
      var E = e.alternate;
      E !== null &&
        ((E = E.updateQueue),
        (f = E.lastBaseUpdate),
        f !== i &&
          (f === null ? (E.firstBaseUpdate = k) : (f.next = k),
          (E.lastBaseUpdate = p)));
    }
    if (o !== null) {
      var P = l.baseState;
      ((i = 0), (E = k = p = null), (f = o));
      do {
        var M = f.lane,
          U = f.eventTime;
        if ((r & M) === M) {
          E !== null &&
            (E = E.next =
              {
                eventTime: U,
                lane: 0,
                tag: f.tag,
                payload: f.payload,
                callback: f.callback,
                next: null,
              });
          e: {
            var Y = e,
              K = f;
            switch (((M = t), (U = n), K.tag)) {
              case 1:
                if (((Y = K.payload), typeof Y == "function")) {
                  P = Y.call(U, P, M);
                  break e;
                }
                P = Y;
                break e;
              case 3:
                Y.flags = (Y.flags & -65537) | 128;
              case 0:
                if (
                  ((Y = K.payload),
                  (M = typeof Y == "function" ? Y.call(U, P, M) : Y),
                  M == null)
                )
                  break e;
                P = _({}, P, M);
                break e;
              case 2:
                Qn = !0;
            }
          }
          f.callback !== null &&
            f.lane !== 0 &&
            ((e.flags |= 64),
            (M = l.effects),
            M === null ? (l.effects = [f]) : M.push(f));
        } else
          ((U = {
            eventTime: U,
            lane: M,
            tag: f.tag,
            payload: f.payload,
            callback: f.callback,
            next: null,
          }),
            E === null ? ((k = E = U), (p = P)) : (E = E.next = U),
            (i |= M));
        if (((f = f.next), f === null)) {
          if (((f = l.shared.pending), f === null)) break;
          ((M = f),
            (f = M.next),
            (M.next = null),
            (l.lastBaseUpdate = M),
            (l.shared.pending = null));
        }
      } while (!0);
      if (
        (E === null && (p = P),
        (l.baseState = p),
        (l.firstBaseUpdate = k),
        (l.lastBaseUpdate = E),
        (t = l.shared.interleaved),
        t !== null)
      ) {
        l = t;
        do ((i |= l.lane), (l = l.next));
        while (l !== t);
      } else o === null && (l.shared.lanes = 0);
      ((mr |= i), (e.lanes = i), (e.memoizedState = P));
    }
  }
  function La(e, t, n) {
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
  var Cl = {},
    kn = Bn(Cl),
    Ml = Bn(Cl),
    El = Bn(Cl);
  function fr(e) {
    if (e === Cl) throw Error(d(174));
    return e;
  }
  function Ri(e, t) {
    switch ((Xe(El, t), Xe(Ml, e), Xe(kn, Cl), (e = t.nodeType), e)) {
      case 9:
      case 11:
        t = (t = t.documentElement) ? t.namespaceURI : Dn(null, "");
        break;
      default:
        ((e = e === 8 ? t.parentNode : t),
          (t = e.namespaceURI || null),
          (e = e.tagName),
          (t = Dn(t, e)));
    }
    (Ge(kn), Xe(kn, t));
  }
  function Or() {
    (Ge(kn), Ge(Ml), Ge(El));
  }
  function Da(e) {
    fr(El.current);
    var t = fr(kn.current),
      n = Dn(t, e.type);
    t !== n && (Xe(Ml, e), Xe(kn, n));
  }
  function _i(e) {
    Ml.current === e && (Ge(kn), Ge(Ml));
  }
  var nt = Bn(0);
  function go(e) {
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
  var Ii = [];
  function Li() {
    for (var e = 0; e < Ii.length; e++)
      Ii[e]._workInProgressVersionPrimary = null;
    Ii.length = 0;
  }
  var yo = q.ReactCurrentDispatcher,
    Di = q.ReactCurrentBatchConfig,
    pr = 0,
    rt = null,
    ut = null,
    ft = null,
    xo = !1,
    bl = !1,
    Tl = 0,
    Cd = 0;
  function Nt() {
    throw Error(d(321));
  }
  function Fi(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!ln(e[n], t[n])) return !1;
    return !0;
  }
  function Ai(e, t, n, r, l, o) {
    if (
      ((pr = o),
      (rt = t),
      (t.memoizedState = null),
      (t.updateQueue = null),
      (t.lanes = 0),
      (yo.current = e === null || e.memoizedState === null ? Td : Pd),
      (e = n(r, l)),
      bl)
    ) {
      o = 0;
      do {
        if (((bl = !1), (Tl = 0), 25 <= o)) throw Error(d(301));
        ((o += 1),
          (ft = ut = null),
          (t.updateQueue = null),
          (yo.current = zd),
          (e = n(r, l)));
      } while (bl);
    }
    if (
      ((yo.current = So),
      (t = ut !== null && ut.next !== null),
      (pr = 0),
      (ft = ut = rt = null),
      (xo = !1),
      t)
    )
      throw Error(d(300));
    return e;
  }
  function Oi() {
    var e = Tl !== 0;
    return ((Tl = 0), e);
  }
  function Sn() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null,
    };
    return (ft === null ? (rt.memoizedState = ft = e) : (ft = ft.next = e), ft);
  }
  function Gt() {
    if (ut === null) {
      var e = rt.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = ut.next;
    var t = ft === null ? rt.memoizedState : ft.next;
    if (t !== null) ((ft = t), (ut = e));
    else {
      if (e === null) throw Error(d(310));
      ((ut = e),
        (e = {
          memoizedState: ut.memoizedState,
          baseState: ut.baseState,
          baseQueue: ut.baseQueue,
          queue: ut.queue,
          next: null,
        }),
        ft === null ? (rt.memoizedState = ft = e) : (ft = ft.next = e));
    }
    return ft;
  }
  function Pl(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function $i(e) {
    var t = Gt(),
      n = t.queue;
    if (n === null) throw Error(d(311));
    n.lastRenderedReducer = e;
    var r = ut,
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
        var E = k.lane;
        if ((pr & E) === E)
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
            lane: E,
            action: k.action,
            hasEagerState: k.hasEagerState,
            eagerState: k.eagerState,
            next: null,
          };
          (p === null ? ((f = p = P), (i = r)) : (p = p.next = P),
            (rt.lanes |= E),
            (mr |= E));
        }
        k = k.next;
      } while (k !== null && k !== o);
      (p === null ? (i = r) : (p.next = f),
        ln(r, t.memoizedState) || (Rt = !0),
        (t.memoizedState = r),
        (t.baseState = i),
        (t.baseQueue = p),
        (n.lastRenderedState = r));
    }
    if (((e = n.interleaved), e !== null)) {
      l = e;
      do ((o = l.lane), (rt.lanes |= o), (mr |= o), (l = l.next));
      while (l !== e);
    } else l === null && (n.lanes = 0);
    return [t.memoizedState, n.dispatch];
  }
  function Ui(e) {
    var t = Gt(),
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
      (ln(o, t.memoizedState) || (Rt = !0),
        (t.memoizedState = o),
        t.baseQueue === null && (t.baseState = o),
        (n.lastRenderedState = o));
    }
    return [o, r];
  }
  function Fa() {}
  function Aa(e, t) {
    var n = rt,
      r = Gt(),
      l = t(),
      o = !ln(r.memoizedState, l);
    if (
      (o && ((r.memoizedState = l), (Rt = !0)),
      (r = r.queue),
      Hi(Ua.bind(null, n, r, e), [e]),
      r.getSnapshot !== t || o || (ft !== null && ft.memoizedState.tag & 1))
    ) {
      if (
        ((n.flags |= 2048),
        zl(9, $a.bind(null, n, r, l, t), void 0, null),
        pt === null)
      )
        throw Error(d(349));
      (pr & 30) !== 0 || Oa(n, t, l);
    }
    return l;
  }
  function Oa(e, t, n) {
    ((e.flags |= 16384),
      (e = { getSnapshot: t, value: n }),
      (t = rt.updateQueue),
      t === null
        ? ((t = { lastEffect: null, stores: null }),
          (rt.updateQueue = t),
          (t.stores = [e]))
        : ((n = t.stores), n === null ? (t.stores = [e]) : n.push(e)));
  }
  function $a(e, t, n, r) {
    ((t.value = n), (t.getSnapshot = r), Ha(t) && Wa(e));
  }
  function Ua(e, t, n) {
    return n(function () {
      Ha(t) && Wa(e);
    });
  }
  function Ha(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !ln(e, n);
    } catch {
      return !0;
    }
  }
  function Wa(e) {
    var t = Rn(e, 1);
    t !== null && cn(t, e, 1, -1);
  }
  function Va(e) {
    var t = Sn();
    return (
      typeof e == "function" && (e = e()),
      (t.memoizedState = t.baseState = e),
      (e = {
        pending: null,
        interleaved: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Pl,
        lastRenderedState: e,
      }),
      (t.queue = e),
      (e = e.dispatch = bd.bind(null, rt, e)),
      [t.memoizedState, e]
    );
  }
  function zl(e, t, n, r) {
    return (
      (e = { tag: e, create: t, destroy: n, deps: r, next: null }),
      (t = rt.updateQueue),
      t === null
        ? ((t = { lastEffect: null, stores: null }),
          (rt.updateQueue = t),
          (t.lastEffect = e.next = e))
        : ((n = t.lastEffect),
          n === null
            ? (t.lastEffect = e.next = e)
            : ((r = n.next), (n.next = e), (e.next = r), (t.lastEffect = e))),
      e
    );
  }
  function Ba() {
    return Gt().memoizedState;
  }
  function wo(e, t, n, r) {
    var l = Sn();
    ((rt.flags |= e),
      (l.memoizedState = zl(1 | t, n, void 0, r === void 0 ? null : r)));
  }
  function ko(e, t, n, r) {
    var l = Gt();
    r = r === void 0 ? null : r;
    var o = void 0;
    if (ut !== null) {
      var i = ut.memoizedState;
      if (((o = i.destroy), r !== null && Fi(r, i.deps))) {
        l.memoizedState = zl(t, n, o, r);
        return;
      }
    }
    ((rt.flags |= e), (l.memoizedState = zl(1 | t, n, o, r)));
  }
  function Xa(e, t) {
    return wo(8390656, 8, e, t);
  }
  function Hi(e, t) {
    return ko(2048, 8, e, t);
  }
  function Ya(e, t) {
    return ko(4, 2, e, t);
  }
  function Qa(e, t) {
    return ko(4, 4, e, t);
  }
  function Ka(e, t) {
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
  function Ga(e, t, n) {
    return (
      (n = n != null ? n.concat([e]) : null),
      ko(4, 4, Ka.bind(null, t, e), n)
    );
  }
  function Wi() {}
  function Za(e, t) {
    var n = Gt();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Fi(t, r[1])
      ? r[0]
      : ((n.memoizedState = [e, t]), e);
  }
  function qa(e, t) {
    var n = Gt();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Fi(t, r[1])
      ? r[0]
      : ((e = e()), (n.memoizedState = [e, t]), e);
  }
  function Ja(e, t, n) {
    return (pr & 21) === 0
      ? (e.baseState && ((e.baseState = !1), (Rt = !0)), (e.memoizedState = n))
      : (ln(n, t) ||
          ((n = Be()), (rt.lanes |= n), (mr |= n), (e.baseState = !0)),
        t);
  }
  function Md(e, t) {
    var n = je;
    ((je = n !== 0 && 4 > n ? n : 4), e(!0));
    var r = Di.transition;
    Di.transition = {};
    try {
      (e(!1), t());
    } finally {
      ((je = n), (Di.transition = r));
    }
  }
  function eu() {
    return Gt().memoizedState;
  }
  function Ed(e, t, n) {
    var r = Jn(e);
    if (
      ((n = {
        lane: r,
        action: n,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      tu(e))
    )
      nu(t, n);
    else if (((n = Ra(e, t, n, r)), n !== null)) {
      var l = bt();
      (cn(n, e, r, l), ru(n, t, r));
    }
  }
  function bd(e, t, n) {
    var r = Jn(e),
      l = {
        lane: r,
        action: n,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      };
    if (tu(e)) nu(t, l);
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
          if (((l.hasEagerState = !0), (l.eagerState = f), ln(f, i))) {
            var p = t.interleaved;
            (p === null
              ? ((l.next = l), Pi(t))
              : ((l.next = p.next), (p.next = l)),
              (t.interleaved = l));
            return;
          }
        } catch {
        } finally {
        }
      ((n = Ra(e, t, l, r)),
        n !== null && ((l = bt()), cn(n, e, r, l), ru(n, t, r)));
    }
  }
  function tu(e) {
    var t = e.alternate;
    return e === rt || (t !== null && t === rt);
  }
  function nu(e, t) {
    bl = xo = !0;
    var n = e.pending;
    (n === null ? (t.next = t) : ((t.next = n.next), (n.next = t)),
      (e.pending = t));
  }
  function ru(e, t, n) {
    if ((n & 4194240) !== 0) {
      var r = t.lanes;
      ((r &= e.pendingLanes), (n |= r), (t.lanes = n), We(e, n));
    }
  }
  var So = {
      readContext: Kt,
      useCallback: Nt,
      useContext: Nt,
      useEffect: Nt,
      useImperativeHandle: Nt,
      useInsertionEffect: Nt,
      useLayoutEffect: Nt,
      useMemo: Nt,
      useReducer: Nt,
      useRef: Nt,
      useState: Nt,
      useDebugValue: Nt,
      useDeferredValue: Nt,
      useTransition: Nt,
      useMutableSource: Nt,
      useSyncExternalStore: Nt,
      useId: Nt,
      unstable_isNewReconciler: !1,
    },
    Td = {
      readContext: Kt,
      useCallback: function (e, t) {
        return ((Sn().memoizedState = [e, t === void 0 ? null : t]), e);
      },
      useContext: Kt,
      useEffect: Xa,
      useImperativeHandle: function (e, t, n) {
        return (
          (n = n != null ? n.concat([e]) : null),
          wo(4194308, 4, Ka.bind(null, t, e), n)
        );
      },
      useLayoutEffect: function (e, t) {
        return wo(4194308, 4, e, t);
      },
      useInsertionEffect: function (e, t) {
        return wo(4, 2, e, t);
      },
      useMemo: function (e, t) {
        var n = Sn();
        return (
          (t = t === void 0 ? null : t),
          (e = e()),
          (n.memoizedState = [e, t]),
          e
        );
      },
      useReducer: function (e, t, n) {
        var r = Sn();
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
          (e = e.dispatch = Ed.bind(null, rt, e)),
          [r.memoizedState, e]
        );
      },
      useRef: function (e) {
        var t = Sn();
        return ((e = { current: e }), (t.memoizedState = e));
      },
      useState: Va,
      useDebugValue: Wi,
      useDeferredValue: function (e) {
        return (Sn().memoizedState = e);
      },
      useTransition: function () {
        var e = Va(!1),
          t = e[0];
        return ((e = Md.bind(null, e[1])), (Sn().memoizedState = e), [t, e]);
      },
      useMutableSource: function () {},
      useSyncExternalStore: function (e, t, n) {
        var r = rt,
          l = Sn();
        if (qe) {
          if (n === void 0) throw Error(d(407));
          n = n();
        } else {
          if (((n = t()), pt === null)) throw Error(d(349));
          (pr & 30) !== 0 || Oa(r, t, n);
        }
        l.memoizedState = n;
        var o = { value: n, getSnapshot: t };
        return (
          (l.queue = o),
          Xa(Ua.bind(null, r, o, e), [e]),
          (r.flags |= 2048),
          zl(9, $a.bind(null, r, o, n, t), void 0, null),
          n
        );
      },
      useId: function () {
        var e = Sn(),
          t = pt.identifierPrefix;
        if (qe) {
          var n = zn,
            r = Pn;
          ((n = (r & ~(1 << (32 - Ie(r) - 1))).toString(32) + n),
            (t = ":" + t + "R" + n),
            (n = Tl++),
            0 < n && (t += "H" + n.toString(32)),
            (t += ":"));
        } else ((n = Cd++), (t = ":" + t + "r" + n.toString(32) + ":"));
        return (e.memoizedState = t);
      },
      unstable_isNewReconciler: !1,
    },
    Pd = {
      readContext: Kt,
      useCallback: Za,
      useContext: Kt,
      useEffect: Hi,
      useImperativeHandle: Ga,
      useInsertionEffect: Ya,
      useLayoutEffect: Qa,
      useMemo: qa,
      useReducer: $i,
      useRef: Ba,
      useState: function () {
        return $i(Pl);
      },
      useDebugValue: Wi,
      useDeferredValue: function (e) {
        var t = Gt();
        return Ja(t, ut.memoizedState, e);
      },
      useTransition: function () {
        var e = $i(Pl)[0],
          t = Gt().memoizedState;
        return [e, t];
      },
      useMutableSource: Fa,
      useSyncExternalStore: Aa,
      useId: eu,
      unstable_isNewReconciler: !1,
    },
    zd = {
      readContext: Kt,
      useCallback: Za,
      useContext: Kt,
      useEffect: Hi,
      useImperativeHandle: Ga,
      useInsertionEffect: Ya,
      useLayoutEffect: Qa,
      useMemo: qa,
      useReducer: Ui,
      useRef: Ba,
      useState: function () {
        return Ui(Pl);
      },
      useDebugValue: Wi,
      useDeferredValue: function (e) {
        var t = Gt();
        return ut === null ? (t.memoizedState = e) : Ja(t, ut.memoizedState, e);
      },
      useTransition: function () {
        var e = Ui(Pl)[0],
          t = Gt().memoizedState;
        return [e, t];
      },
      useMutableSource: Fa,
      useSyncExternalStore: Aa,
      useId: eu,
      unstable_isNewReconciler: !1,
    };
  function sn(e, t) {
    if (e && e.defaultProps) {
      ((t = _({}, t)), (e = e.defaultProps));
      for (var n in e) t[n] === void 0 && (t[n] = e[n]);
      return t;
    }
    return t;
  }
  function Vi(e, t, n, r) {
    ((t = e.memoizedState),
      (n = n(r, t)),
      (n = n == null ? t : _({}, t, n)),
      (e.memoizedState = n),
      e.lanes === 0 && (e.updateQueue.baseState = n));
  }
  var No = {
    isMounted: function (e) {
      return (e = e._reactInternals) ? nn(e) === e : !1;
    },
    enqueueSetState: function (e, t, n) {
      e = e._reactInternals;
      var r = bt(),
        l = Jn(e),
        o = _n(r, l);
      ((o.payload = t),
        n != null && (o.callback = n),
        (t = Kn(e, o, l)),
        t !== null && (cn(t, e, l, r), ho(t, e, l)));
    },
    enqueueReplaceState: function (e, t, n) {
      e = e._reactInternals;
      var r = bt(),
        l = Jn(e),
        o = _n(r, l);
      ((o.tag = 1),
        (o.payload = t),
        n != null && (o.callback = n),
        (t = Kn(e, o, l)),
        t !== null && (cn(t, e, l, r), ho(t, e, l)));
    },
    enqueueForceUpdate: function (e, t) {
      e = e._reactInternals;
      var n = bt(),
        r = Jn(e),
        l = _n(n, r);
      ((l.tag = 2),
        t != null && (l.callback = t),
        (t = Kn(e, l, r)),
        t !== null && (cn(t, e, r, n), ho(t, e, r)));
    },
  };
  function lu(e, t, n, r, l, o, i) {
    return (
      (e = e.stateNode),
      typeof e.shouldComponentUpdate == "function"
        ? e.shouldComponentUpdate(r, o, i)
        : t.prototype && t.prototype.isPureReactComponent
          ? !gl(n, r) || !gl(l, o)
          : !0
    );
  }
  function ou(e, t, n) {
    var r = !1,
      l = Xn,
      o = t.contextType;
    return (
      typeof o == "object" && o !== null
        ? (o = Kt(o))
        : ((l = zt(t) ? ar : St.current),
          (r = t.contextTypes),
          (o = (r = r != null) ? Rr(e, l) : Xn)),
      (t = new t(n, o)),
      (e.memoizedState =
        t.state !== null && t.state !== void 0 ? t.state : null),
      (t.updater = No),
      (e.stateNode = t),
      (t._reactInternals = e),
      r &&
        ((e = e.stateNode),
        (e.__reactInternalMemoizedUnmaskedChildContext = l),
        (e.__reactInternalMemoizedMaskedChildContext = o)),
      t
    );
  }
  function iu(e, t, n, r) {
    ((e = t.state),
      typeof t.componentWillReceiveProps == "function" &&
        t.componentWillReceiveProps(n, r),
      typeof t.UNSAFE_componentWillReceiveProps == "function" &&
        t.UNSAFE_componentWillReceiveProps(n, r),
      t.state !== e && No.enqueueReplaceState(t, t.state, null));
  }
  function Bi(e, t, n, r) {
    var l = e.stateNode;
    ((l.props = n), (l.state = e.memoizedState), (l.refs = {}), zi(e));
    var o = t.contextType;
    (typeof o == "object" && o !== null
      ? (l.context = Kt(o))
      : ((o = zt(t) ? ar : St.current), (l.context = Rr(e, o))),
      (l.state = e.memoizedState),
      (o = t.getDerivedStateFromProps),
      typeof o == "function" && (Vi(e, t, o, n), (l.state = e.memoizedState)),
      typeof t.getDerivedStateFromProps == "function" ||
        typeof l.getSnapshotBeforeUpdate == "function" ||
        (typeof l.UNSAFE_componentWillMount != "function" &&
          typeof l.componentWillMount != "function") ||
        ((t = l.state),
        typeof l.componentWillMount == "function" && l.componentWillMount(),
        typeof l.UNSAFE_componentWillMount == "function" &&
          l.UNSAFE_componentWillMount(),
        t !== l.state && No.enqueueReplaceState(l, l.state, null),
        vo(e, n, l, r),
        (l.state = e.memoizedState)),
      typeof l.componentDidMount == "function" && (e.flags |= 4194308));
  }
  function $r(e, t) {
    try {
      var n = "",
        r = t;
      do ((n += ue(r)), (r = r.return));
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
  function Xi(e, t, n) {
    return { value: e, source: null, stack: n ?? null, digest: t ?? null };
  }
  function Yi(e, t) {
    try {
      console.error(t.value);
    } catch (n) {
      setTimeout(function () {
        throw n;
      });
    }
  }
  var Rd = typeof WeakMap == "function" ? WeakMap : Map;
  function su(e, t, n) {
    ((n = _n(-1, n)), (n.tag = 3), (n.payload = { element: null }));
    var r = t.value;
    return (
      (n.callback = function () {
        (Po || ((Po = !0), (as = r)), Yi(e, t));
      }),
      n
    );
  }
  function au(e, t, n) {
    ((n = _n(-1, n)), (n.tag = 3));
    var r = e.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var l = t.value;
      ((n.payload = function () {
        return r(l);
      }),
        (n.callback = function () {
          Yi(e, t);
        }));
    }
    var o = e.stateNode;
    return (
      o !== null &&
        typeof o.componentDidCatch == "function" &&
        (n.callback = function () {
          (Yi(e, t),
            typeof r != "function" &&
              (Zn === null ? (Zn = new Set([this])) : Zn.add(this)));
          var i = t.stack;
          this.componentDidCatch(t.value, {
            componentStack: i !== null ? i : "",
          });
        }),
      n
    );
  }
  function uu(e, t, n) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new Rd();
      var l = new Set();
      r.set(t, l);
    } else ((l = r.get(t)), l === void 0 && ((l = new Set()), r.set(t, l)));
    l.has(n) || (l.add(n), (e = Xd.bind(null, e, t, n)), t.then(e, e));
  }
  function cu(e) {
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
  function du(e, t, n, r, l) {
    return (e.mode & 1) === 0
      ? (e === t
          ? (e.flags |= 65536)
          : ((e.flags |= 128),
            (n.flags |= 131072),
            (n.flags &= -52805),
            n.tag === 1 &&
              (n.alternate === null
                ? (n.tag = 17)
                : ((t = _n(-1, 1)), (t.tag = 2), Kn(n, t, 1))),
            (n.lanes |= 1)),
        e)
      : ((e.flags |= 65536), (e.lanes = l), e);
  }
  var _d = q.ReactCurrentOwner,
    Rt = !1;
  function Et(e, t, n, r) {
    t.child = e === null ? za(t, null, n, r) : Dr(t, e.child, n, r);
  }
  function fu(e, t, n, r, l) {
    n = n.render;
    var o = t.ref;
    return (
      Ar(t, l),
      (r = Ai(e, t, n, r, o, l)),
      (n = Oi()),
      e !== null && !Rt
        ? ((t.updateQueue = e.updateQueue),
          (t.flags &= -2053),
          (e.lanes &= ~l),
          In(e, t, l))
        : (qe && n && ki(t), (t.flags |= 1), Et(e, t, r, l), t.child)
    );
  }
  function pu(e, t, n, r, l) {
    if (e === null) {
      var o = n.type;
      return typeof o == "function" &&
        !hs(o) &&
        o.defaultProps === void 0 &&
        n.compare === null &&
        n.defaultProps === void 0
        ? ((t.tag = 15), (t.type = o), mu(e, t, o, r, l))
        : ((e = Do(n.type, null, r, t, t.mode, l)),
          (e.ref = t.ref),
          (e.return = t),
          (t.child = e));
    }
    if (((o = e.child), (e.lanes & l) === 0)) {
      var i = o.memoizedProps;
      if (
        ((n = n.compare), (n = n !== null ? n : gl), n(i, r) && e.ref === t.ref)
      )
        return In(e, t, l);
    }
    return (
      (t.flags |= 1),
      (e = tr(o, r)),
      (e.ref = t.ref),
      (e.return = t),
      (t.child = e)
    );
  }
  function mu(e, t, n, r, l) {
    if (e !== null) {
      var o = e.memoizedProps;
      if (gl(o, r) && e.ref === t.ref)
        if (((Rt = !1), (t.pendingProps = r = o), (e.lanes & l) !== 0))
          (e.flags & 131072) !== 0 && (Rt = !0);
        else return ((t.lanes = e.lanes), In(e, t, l));
    }
    return Qi(e, t, n, r, l);
  }
  function hu(e, t, n) {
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
          Xe(Hr, Ut),
          (Ut |= n));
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
            Xe(Hr, Ut),
            (Ut |= e),
            null
          );
        ((t.memoizedState = {
          baseLanes: 0,
          cachePool: null,
          transitions: null,
        }),
          (r = o !== null ? o.baseLanes : n),
          Xe(Hr, Ut),
          (Ut |= r));
      }
    else
      (o !== null ? ((r = o.baseLanes | n), (t.memoizedState = null)) : (r = n),
        Xe(Hr, Ut),
        (Ut |= r));
    return (Et(e, t, l, n), t.child);
  }
  function vu(e, t) {
    var n = t.ref;
    ((e === null && n !== null) || (e !== null && e.ref !== n)) &&
      ((t.flags |= 512), (t.flags |= 2097152));
  }
  function Qi(e, t, n, r, l) {
    var o = zt(n) ? ar : St.current;
    return (
      (o = Rr(t, o)),
      Ar(t, l),
      (n = Ai(e, t, n, r, o, l)),
      (r = Oi()),
      e !== null && !Rt
        ? ((t.updateQueue = e.updateQueue),
          (t.flags &= -2053),
          (e.lanes &= ~l),
          In(e, t, l))
        : (qe && r && ki(t), (t.flags |= 1), Et(e, t, n, l), t.child)
    );
  }
  function gu(e, t, n, r, l) {
    if (zt(n)) {
      var o = !0;
      io(t);
    } else o = !1;
    if ((Ar(t, l), t.stateNode === null))
      (Co(e, t), ou(t, n, r), Bi(t, n, r, l), (r = !0));
    else if (e === null) {
      var i = t.stateNode,
        f = t.memoizedProps;
      i.props = f;
      var p = i.context,
        k = n.contextType;
      typeof k == "object" && k !== null
        ? (k = Kt(k))
        : ((k = zt(n) ? ar : St.current), (k = Rr(t, k)));
      var E = n.getDerivedStateFromProps,
        P =
          typeof E == "function" ||
          typeof i.getSnapshotBeforeUpdate == "function";
      (P ||
        (typeof i.UNSAFE_componentWillReceiveProps != "function" &&
          typeof i.componentWillReceiveProps != "function") ||
        ((f !== r || p !== k) && iu(t, i, r, k)),
        (Qn = !1));
      var M = t.memoizedState;
      ((i.state = M),
        vo(t, r, i, l),
        (p = t.memoizedState),
        f !== r || M !== p || Pt.current || Qn
          ? (typeof E == "function" && (Vi(t, n, E, r), (p = t.memoizedState)),
            (f = Qn || lu(t, n, f, r, M, p, k))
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
        _a(e, t),
        (f = t.memoizedProps),
        (k = t.type === t.elementType ? f : sn(t.type, f)),
        (i.props = k),
        (P = t.pendingProps),
        (M = i.context),
        (p = n.contextType),
        typeof p == "object" && p !== null
          ? (p = Kt(p))
          : ((p = zt(n) ? ar : St.current), (p = Rr(t, p))));
      var U = n.getDerivedStateFromProps;
      ((E =
        typeof U == "function" ||
        typeof i.getSnapshotBeforeUpdate == "function") ||
        (typeof i.UNSAFE_componentWillReceiveProps != "function" &&
          typeof i.componentWillReceiveProps != "function") ||
        ((f !== P || M !== p) && iu(t, i, r, p)),
        (Qn = !1),
        (M = t.memoizedState),
        (i.state = M),
        vo(t, r, i, l));
      var Y = t.memoizedState;
      f !== P || M !== Y || Pt.current || Qn
        ? (typeof U == "function" && (Vi(t, n, U, r), (Y = t.memoizedState)),
          (k = Qn || lu(t, n, k, r, M, Y, p) || !1)
            ? (E ||
                (typeof i.UNSAFE_componentWillUpdate != "function" &&
                  typeof i.componentWillUpdate != "function") ||
                (typeof i.componentWillUpdate == "function" &&
                  i.componentWillUpdate(r, Y, p),
                typeof i.UNSAFE_componentWillUpdate == "function" &&
                  i.UNSAFE_componentWillUpdate(r, Y, p)),
              typeof i.componentDidUpdate == "function" && (t.flags |= 4),
              typeof i.getSnapshotBeforeUpdate == "function" &&
                (t.flags |= 1024))
            : (typeof i.componentDidUpdate != "function" ||
                (f === e.memoizedProps && M === e.memoizedState) ||
                (t.flags |= 4),
              typeof i.getSnapshotBeforeUpdate != "function" ||
                (f === e.memoizedProps && M === e.memoizedState) ||
                (t.flags |= 1024),
              (t.memoizedProps = r),
              (t.memoizedState = Y)),
          (i.props = r),
          (i.state = Y),
          (i.context = p),
          (r = k))
        : (typeof i.componentDidUpdate != "function" ||
            (f === e.memoizedProps && M === e.memoizedState) ||
            (t.flags |= 4),
          typeof i.getSnapshotBeforeUpdate != "function" ||
            (f === e.memoizedProps && M === e.memoizedState) ||
            (t.flags |= 1024),
          (r = !1));
    }
    return Ki(e, t, n, r, o, l);
  }
  function Ki(e, t, n, r, l, o) {
    vu(e, t);
    var i = (t.flags & 128) !== 0;
    if (!r && !i) return (l && Sa(t, n, !1), In(e, t, o));
    ((r = t.stateNode), (_d.current = t));
    var f =
      i && typeof n.getDerivedStateFromError != "function" ? null : r.render();
    return (
      (t.flags |= 1),
      e !== null && i
        ? ((t.child = Dr(t, e.child, null, o)), (t.child = Dr(t, null, f, o)))
        : Et(e, t, f, o),
      (t.memoizedState = r.state),
      l && Sa(t, n, !0),
      t.child
    );
  }
  function yu(e) {
    var t = e.stateNode;
    (t.pendingContext
      ? wa(e, t.pendingContext, t.pendingContext !== t.context)
      : t.context && wa(e, t.context, !1),
      Ri(e, t.containerInfo));
  }
  function xu(e, t, n, r, l) {
    return (Lr(), Ci(l), (t.flags |= 256), Et(e, t, n, r), t.child);
  }
  var Gi = { dehydrated: null, treeContext: null, retryLane: 0 };
  function Zi(e) {
    return { baseLanes: e, cachePool: null, transitions: null };
  }
  function wu(e, t, n) {
    var r = t.pendingProps,
      l = nt.current,
      o = !1,
      i = (t.flags & 128) !== 0,
      f;
    if (
      ((f = i) ||
        (f = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0),
      f
        ? ((o = !0), (t.flags &= -129))
        : (e === null || e.memoizedState !== null) && (l |= 1),
      Xe(nt, l & 1),
      e === null)
    )
      return (
        ji(t),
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
                  : (o = Fo(i, r, 0, null)),
                (e = yr(e, r, n, null)),
                (o.return = t),
                (e.return = t),
                (o.sibling = e),
                (t.child = o),
                (t.child.memoizedState = Zi(n)),
                (t.memoizedState = Gi),
                e)
              : qi(t, i))
      );
    if (((l = e.memoizedState), l !== null && ((f = l.dehydrated), f !== null)))
      return Id(e, t, i, r, f, l, n);
    if (o) {
      ((o = r.fallback), (i = t.mode), (l = e.child), (f = l.sibling));
      var p = { mode: "hidden", children: r.children };
      return (
        (i & 1) === 0 && t.child !== l
          ? ((r = t.child),
            (r.childLanes = 0),
            (r.pendingProps = p),
            (t.deletions = null))
          : ((r = tr(l, p)), (r.subtreeFlags = l.subtreeFlags & 14680064)),
        f !== null ? (o = tr(f, o)) : ((o = yr(o, i, n, null)), (o.flags |= 2)),
        (o.return = t),
        (r.return = t),
        (r.sibling = o),
        (t.child = r),
        (r = o),
        (o = t.child),
        (i = e.child.memoizedState),
        (i =
          i === null
            ? Zi(n)
            : {
                baseLanes: i.baseLanes | n,
                cachePool: null,
                transitions: i.transitions,
              }),
        (o.memoizedState = i),
        (o.childLanes = e.childLanes & ~n),
        (t.memoizedState = Gi),
        r
      );
    }
    return (
      (o = e.child),
      (e = o.sibling),
      (r = tr(o, { mode: "visible", children: r.children })),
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
  function qi(e, t) {
    return (
      (t = Fo({ mode: "visible", children: t }, e.mode, 0, null)),
      (t.return = e),
      (e.child = t)
    );
  }
  function jo(e, t, n, r) {
    return (
      r !== null && Ci(r),
      Dr(t, e.child, null, n),
      (e = qi(t, t.pendingProps.children)),
      (e.flags |= 2),
      (t.memoizedState = null),
      e
    );
  }
  function Id(e, t, n, r, l, o, i) {
    if (n)
      return t.flags & 256
        ? ((t.flags &= -257), (r = Xi(Error(d(422)))), jo(e, t, i, r))
        : t.memoizedState !== null
          ? ((t.child = e.child), (t.flags |= 128), null)
          : ((o = r.fallback),
            (l = t.mode),
            (r = Fo({ mode: "visible", children: r.children }, l, 0, null)),
            (o = yr(o, l, i, null)),
            (o.flags |= 2),
            (r.return = t),
            (o.return = t),
            (r.sibling = o),
            (t.child = r),
            (t.mode & 1) !== 0 && Dr(t, e.child, null, i),
            (t.child.memoizedState = Zi(i)),
            (t.memoizedState = Gi),
            o);
    if ((t.mode & 1) === 0) return jo(e, t, i, null);
    if (l.data === "$!") {
      if (((r = l.nextSibling && l.nextSibling.dataset), r)) var f = r.dgst;
      return (
        (r = f),
        (o = Error(d(419))),
        (r = Xi(o, r, void 0)),
        jo(e, t, i, r)
      );
    }
    if (((f = (i & e.childLanes) !== 0), Rt || f)) {
      if (((r = pt), r !== null)) {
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
            ((o.retryLane = l), Rn(e, l), cn(r, e, l, -1)));
      }
      return (ms(), (r = Xi(Error(d(421)))), jo(e, t, i, r));
    }
    return l.data === "$?"
      ? ((t.flags |= 128),
        (t.child = e.child),
        (t = Yd.bind(null, e)),
        (l._reactRetry = t),
        null)
      : ((e = o.treeContext),
        ($t = Vn(l.nextSibling)),
        (Ot = t),
        (qe = !0),
        (on = null),
        e !== null &&
          ((Yt[Qt++] = Pn),
          (Yt[Qt++] = zn),
          (Yt[Qt++] = ur),
          (Pn = e.id),
          (zn = e.overflow),
          (ur = t)),
        (t = qi(t, r.children)),
        (t.flags |= 4096),
        t);
  }
  function ku(e, t, n) {
    e.lanes |= t;
    var r = e.alternate;
    (r !== null && (r.lanes |= t), Ti(e.return, t, n));
  }
  function Ji(e, t, n, r, l) {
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
  function Su(e, t, n) {
    var r = t.pendingProps,
      l = r.revealOrder,
      o = r.tail;
    if ((Et(e, t, r.children, n), (r = nt.current), (r & 2) !== 0))
      ((r = (r & 1) | 2), (t.flags |= 128));
    else {
      if (e !== null && (e.flags & 128) !== 0)
        e: for (e = t.child; e !== null;) {
          if (e.tag === 13) e.memoizedState !== null && ku(e, n, t);
          else if (e.tag === 19) ku(e, n, t);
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
    if ((Xe(nt, r), (t.mode & 1) === 0)) t.memoizedState = null;
    else
      switch (l) {
        case "forwards":
          for (n = t.child, l = null; n !== null;)
            ((e = n.alternate),
              e !== null && go(e) === null && (l = n),
              (n = n.sibling));
          ((n = l),
            n === null
              ? ((l = t.child), (t.child = null))
              : ((l = n.sibling), (n.sibling = null)),
            Ji(t, !1, l, n, o));
          break;
        case "backwards":
          for (n = null, l = t.child, t.child = null; l !== null;) {
            if (((e = l.alternate), e !== null && go(e) === null)) {
              t.child = l;
              break;
            }
            ((e = l.sibling), (l.sibling = n), (n = l), (l = e));
          }
          Ji(t, !0, n, null, o);
          break;
        case "together":
          Ji(t, !1, null, null, void 0);
          break;
        default:
          t.memoizedState = null;
      }
    return t.child;
  }
  function Co(e, t) {
    (t.mode & 1) === 0 &&
      e !== null &&
      ((e.alternate = null), (t.alternate = null), (t.flags |= 2));
  }
  function In(e, t, n) {
    if (
      (e !== null && (t.dependencies = e.dependencies),
      (mr |= t.lanes),
      (n & t.childLanes) === 0)
    )
      return null;
    if (e !== null && t.child !== e.child) throw Error(d(153));
    if (t.child !== null) {
      for (
        e = t.child, n = tr(e, e.pendingProps), t.child = n, n.return = t;
        e.sibling !== null;
      )
        ((e = e.sibling),
          (n = n.sibling = tr(e, e.pendingProps)),
          (n.return = t));
      n.sibling = null;
    }
    return t.child;
  }
  function Ld(e, t, n) {
    switch (t.tag) {
      case 3:
        (yu(t), Lr());
        break;
      case 5:
        Da(t);
        break;
      case 1:
        zt(t.type) && io(t);
        break;
      case 4:
        Ri(t, t.stateNode.containerInfo);
        break;
      case 10:
        var r = t.type._context,
          l = t.memoizedProps.value;
        (Xe(po, r._currentValue), (r._currentValue = l));
        break;
      case 13:
        if (((r = t.memoizedState), r !== null))
          return r.dehydrated !== null
            ? (Xe(nt, nt.current & 1), (t.flags |= 128), null)
            : (n & t.child.childLanes) !== 0
              ? wu(e, t, n)
              : (Xe(nt, nt.current & 1),
                (e = In(e, t, n)),
                e !== null ? e.sibling : null);
        Xe(nt, nt.current & 1);
        break;
      case 19:
        if (((r = (n & t.childLanes) !== 0), (e.flags & 128) !== 0)) {
          if (r) return Su(e, t, n);
          t.flags |= 128;
        }
        if (
          ((l = t.memoizedState),
          l !== null &&
            ((l.rendering = null), (l.tail = null), (l.lastEffect = null)),
          Xe(nt, nt.current),
          r)
        )
          break;
        return null;
      case 22:
      case 23:
        return ((t.lanes = 0), hu(e, t, n));
    }
    return In(e, t, n);
  }
  var Nu, es, ju, Cu;
  ((Nu = function (e, t) {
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
    (es = function () {}),
    (ju = function (e, t, n, r) {
      var l = e.memoizedProps;
      if (l !== r) {
        ((e = t.stateNode), fr(kn.current));
        var o = null;
        switch (n) {
          case "input":
            ((l = Ve(e, l)), (r = Ve(e, r)), (o = []));
            break;
          case "select":
            ((l = _({}, l, { value: void 0 })),
              (r = _({}, r, { value: void 0 })),
              (o = []));
            break;
          case "textarea":
            ((l = Jt(e, l)), (r = Jt(e, r)), (o = []));
            break;
          default:
            typeof l.onClick != "function" &&
              typeof r.onClick == "function" &&
              (e.onclick = ro);
        }
        tn(n, r);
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
                      ? (p != null && k === "onScroll" && Ke("scroll", e),
                        o || f === p || (o = []))
                      : (o = o || []).push(k, p));
        }
        n && (o = o || []).push("style", n);
        var k = o;
        (t.updateQueue = k) && (t.flags |= 4);
      }
    }),
    (Cu = function (e, t, n, r) {
      n !== r && (t.flags |= 4);
    }));
  function Rl(e, t) {
    if (!qe)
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
  function jt(e) {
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
  function Dd(e, t, n) {
    var r = t.pendingProps;
    switch ((Si(t), t.tag)) {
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
        return (jt(t), null);
      case 1:
        return (zt(t.type) && oo(), jt(t), null);
      case 3:
        return (
          (r = t.stateNode),
          Or(),
          Ge(Pt),
          Ge(St),
          Li(),
          r.pendingContext &&
            ((r.context = r.pendingContext), (r.pendingContext = null)),
          (e === null || e.child === null) &&
            (co(t)
              ? (t.flags |= 4)
              : e === null ||
                (e.memoizedState.isDehydrated && (t.flags & 256) === 0) ||
                ((t.flags |= 1024), on !== null && (ds(on), (on = null)))),
          es(e, t),
          jt(t),
          null
        );
      case 5:
        _i(t);
        var l = fr(El.current);
        if (((n = t.type), e !== null && t.stateNode != null))
          (ju(e, t, n, r, l),
            e.ref !== t.ref && ((t.flags |= 512), (t.flags |= 2097152)));
        else {
          if (!r) {
            if (t.stateNode === null) throw Error(d(166));
            return (jt(t), null);
          }
          if (((e = fr(kn.current)), co(t))) {
            ((r = t.stateNode), (n = t.type));
            var o = t.memoizedProps;
            switch (((r[wn] = t), (r[Sl] = o), (e = (t.mode & 1) !== 0), n)) {
              case "dialog":
                (Ke("cancel", r), Ke("close", r));
                break;
              case "iframe":
              case "object":
              case "embed":
                Ke("load", r);
                break;
              case "video":
              case "audio":
                for (l = 0; l < xl.length; l++) Ke(xl[l], r);
                break;
              case "source":
                Ke("error", r);
                break;
              case "img":
              case "image":
              case "link":
                (Ke("error", r), Ke("load", r));
                break;
              case "details":
                Ke("toggle", r);
                break;
              case "input":
                (ht(r, o), Ke("invalid", r));
                break;
              case "select":
                ((r._wrapperState = { wasMultiple: !!o.multiple }),
                  Ke("invalid", r));
                break;
              case "textarea":
                (dn(r, o), Ke("invalid", r));
            }
            (tn(n, o), (l = null));
            for (var i in o)
              if (o.hasOwnProperty(i)) {
                var f = o[i];
                i === "children"
                  ? typeof f == "string"
                    ? r.textContent !== f &&
                      (o.suppressHydrationWarning !== !0 &&
                        no(r.textContent, f, e),
                      (l = ["children", f]))
                    : typeof f == "number" &&
                      r.textContent !== "" + f &&
                      (o.suppressHydrationWarning !== !0 &&
                        no(r.textContent, f, e),
                      (l = ["children", "" + f]))
                  : v.hasOwnProperty(i) &&
                    f != null &&
                    i === "onScroll" &&
                    Ke("scroll", r);
              }
            switch (n) {
              case "input":
                (et(r), Ht(r, o, !0));
                break;
              case "textarea":
                (et(r), pn(r));
                break;
              case "select":
              case "option":
                break;
              default:
                typeof o.onClick == "function" && (r.onclick = ro);
            }
            ((r = l), (t.updateQueue = r), r !== null && (t.flags |= 4));
          } else {
            ((i = l.nodeType === 9 ? l : l.ownerDocument),
              e === "http://www.w3.org/1999/xhtml" && (e = rr(n)),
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
              (e[wn] = t),
              (e[Sl] = r),
              Nu(e, t, !1, !1),
              (t.stateNode = e));
            e: {
              switch (((i = Dt(n, r)), n)) {
                case "dialog":
                  (Ke("cancel", e), Ke("close", e), (l = r));
                  break;
                case "iframe":
                case "object":
                case "embed":
                  (Ke("load", e), (l = r));
                  break;
                case "video":
                case "audio":
                  for (l = 0; l < xl.length; l++) Ke(xl[l], e);
                  l = r;
                  break;
                case "source":
                  (Ke("error", e), (l = r));
                  break;
                case "img":
                case "image":
                case "link":
                  (Ke("error", e), Ke("load", e), (l = r));
                  break;
                case "details":
                  (Ke("toggle", e), (l = r));
                  break;
                case "input":
                  (ht(e, r), (l = Ve(e, r)), Ke("invalid", e));
                  break;
                case "option":
                  l = r;
                  break;
                case "select":
                  ((e._wrapperState = { wasMultiple: !!r.multiple }),
                    (l = _({}, r, { value: void 0 })),
                    Ke("invalid", e));
                  break;
                case "textarea":
                  (dn(e, r), (l = Jt(e, r)), Ke("invalid", e));
                  break;
                default:
                  l = r;
              }
              (tn(n, l), (f = l));
              for (o in f)
                if (f.hasOwnProperty(o)) {
                  var p = f[o];
                  o === "style"
                    ? Yr(e, p)
                    : o === "dangerouslySetInnerHTML"
                      ? ((p = p ? p.__html : void 0), p != null && lr(e, p))
                      : o === "children"
                        ? typeof p == "string"
                          ? (n !== "textarea" || p !== "") && jn(e, p)
                          : typeof p == "number" && jn(e, "" + p)
                        : o !== "suppressContentEditableWarning" &&
                          o !== "suppressHydrationWarning" &&
                          o !== "autoFocus" &&
                          (v.hasOwnProperty(o)
                            ? p != null && o === "onScroll" && Ke("scroll", e)
                            : p != null && xe(e, o, p, i));
                }
              switch (n) {
                case "input":
                  (et(e), Ht(e, r, !1));
                  break;
                case "textarea":
                  (et(e), pn(e));
                  break;
                case "option":
                  r.value != null && e.setAttribute("value", "" + _e(r.value));
                  break;
                case "select":
                  ((e.multiple = !!r.multiple),
                    (o = r.value),
                    o != null
                      ? kt(e, !!r.multiple, o, !1)
                      : r.defaultValue != null &&
                        kt(e, !!r.multiple, r.defaultValue, !0));
                  break;
                default:
                  typeof l.onClick == "function" && (e.onclick = ro);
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
        return (jt(t), null);
      case 6:
        if (e && t.stateNode != null) Cu(e, t, e.memoizedProps, r);
        else {
          if (typeof r != "string" && t.stateNode === null) throw Error(d(166));
          if (((n = fr(El.current)), fr(kn.current), co(t))) {
            if (
              ((r = t.stateNode),
              (n = t.memoizedProps),
              (r[wn] = t),
              (o = r.nodeValue !== n) && ((e = Ot), e !== null))
            )
              switch (e.tag) {
                case 3:
                  no(r.nodeValue, n, (e.mode & 1) !== 0);
                  break;
                case 5:
                  e.memoizedProps.suppressHydrationWarning !== !0 &&
                    no(r.nodeValue, n, (e.mode & 1) !== 0);
              }
            o && (t.flags |= 4);
          } else
            ((r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r)),
              (r[wn] = t),
              (t.stateNode = r));
        }
        return (jt(t), null);
      case 13:
        if (
          (Ge(nt),
          (r = t.memoizedState),
          e === null ||
            (e.memoizedState !== null && e.memoizedState.dehydrated !== null))
        ) {
          if (qe && $t !== null && (t.mode & 1) !== 0 && (t.flags & 128) === 0)
            (ba(), Lr(), (t.flags |= 98560), (o = !1));
          else if (((o = co(t)), r !== null && r.dehydrated !== null)) {
            if (e === null) {
              if (!o) throw Error(d(318));
              if (
                ((o = t.memoizedState),
                (o = o !== null ? o.dehydrated : null),
                !o)
              )
                throw Error(d(317));
              o[wn] = t;
            } else
              (Lr(),
                (t.flags & 128) === 0 && (t.memoizedState = null),
                (t.flags |= 4));
            (jt(t), (o = !1));
          } else (on !== null && (ds(on), (on = null)), (o = !0));
          if (!o) return t.flags & 65536 ? t : null;
        }
        return (t.flags & 128) !== 0
          ? ((t.lanes = n), t)
          : ((r = r !== null),
            r !== (e !== null && e.memoizedState !== null) &&
              r &&
              ((t.child.flags |= 8192),
              (t.mode & 1) !== 0 &&
                (e === null || (nt.current & 1) !== 0
                  ? ct === 0 && (ct = 3)
                  : ms())),
            t.updateQueue !== null && (t.flags |= 4),
            jt(t),
            null);
      case 4:
        return (
          Or(),
          es(e, t),
          e === null && wl(t.stateNode.containerInfo),
          jt(t),
          null
        );
      case 10:
        return (bi(t.type._context), jt(t), null);
      case 17:
        return (zt(t.type) && oo(), jt(t), null);
      case 19:
        if ((Ge(nt), (o = t.memoizedState), o === null)) return (jt(t), null);
        if (((r = (t.flags & 128) !== 0), (i = o.rendering), i === null))
          if (r) Rl(o, !1);
          else {
            if (ct !== 0 || (e !== null && (e.flags & 128) !== 0))
              for (e = t.child; e !== null;) {
                if (((i = go(e)), i !== null)) {
                  for (
                    t.flags |= 128,
                      Rl(o, !1),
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
                  return (Xe(nt, (nt.current & 1) | 2), t.child);
                }
                e = e.sibling;
              }
            o.tail !== null &&
              j() > Wr &&
              ((t.flags |= 128), (r = !0), Rl(o, !1), (t.lanes = 4194304));
          }
        else {
          if (!r)
            if (((e = go(i)), e !== null)) {
              if (
                ((t.flags |= 128),
                (r = !0),
                (n = e.updateQueue),
                n !== null && ((t.updateQueue = n), (t.flags |= 4)),
                Rl(o, !0),
                o.tail === null &&
                  o.tailMode === "hidden" &&
                  !i.alternate &&
                  !qe)
              )
                return (jt(t), null);
            } else
              2 * j() - o.renderingStartTime > Wr &&
                n !== 1073741824 &&
                ((t.flags |= 128), (r = !0), Rl(o, !1), (t.lanes = 4194304));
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
            (o.renderingStartTime = j()),
            (t.sibling = null),
            (n = nt.current),
            Xe(nt, r ? (n & 1) | 2 : n & 1),
            t)
          : (jt(t), null);
      case 22:
      case 23:
        return (
          ps(),
          (r = t.memoizedState !== null),
          e !== null && (e.memoizedState !== null) !== r && (t.flags |= 8192),
          r && (t.mode & 1) !== 0
            ? (Ut & 1073741824) !== 0 &&
              (jt(t), t.subtreeFlags & 6 && (t.flags |= 8192))
            : jt(t),
          null
        );
      case 24:
        return null;
      case 25:
        return null;
    }
    throw Error(d(156, t.tag));
  }
  function Fd(e, t) {
    switch ((Si(t), t.tag)) {
      case 1:
        return (
          zt(t.type) && oo(),
          (e = t.flags),
          e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
        );
      case 3:
        return (
          Or(),
          Ge(Pt),
          Ge(St),
          Li(),
          (e = t.flags),
          (e & 65536) !== 0 && (e & 128) === 0
            ? ((t.flags = (e & -65537) | 128), t)
            : null
        );
      case 5:
        return (_i(t), null);
      case 13:
        if (
          (Ge(nt), (e = t.memoizedState), e !== null && e.dehydrated !== null)
        ) {
          if (t.alternate === null) throw Error(d(340));
          Lr();
        }
        return (
          (e = t.flags),
          e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
        );
      case 19:
        return (Ge(nt), null);
      case 4:
        return (Or(), null);
      case 10:
        return (bi(t.type._context), null);
      case 22:
      case 23:
        return (ps(), null);
      case 24:
        return null;
      default:
        return null;
    }
  }
  var Mo = !1,
    Ct = !1,
    Ad = typeof WeakSet == "function" ? WeakSet : Set,
    X = null;
  function Ur(e, t) {
    var n = e.ref;
    if (n !== null)
      if (typeof n == "function")
        try {
          n(null);
        } catch (r) {
          ot(e, t, r);
        }
      else n.current = null;
  }
  function ts(e, t, n) {
    try {
      n();
    } catch (r) {
      ot(e, t, r);
    }
  }
  var Mu = !1;
  function Od(e, t) {
    if (((pi = Bl), (e = la()), oi(e))) {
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
              E = 0,
              P = e,
              M = null;
            t: for (;;) {
              for (
                var U;
                P !== n || (l !== 0 && P.nodeType !== 3) || (f = i + l),
                  P !== o || (r !== 0 && P.nodeType !== 3) || (p = i + r),
                  P.nodeType === 3 && (i += P.nodeValue.length),
                  (U = P.firstChild) !== null;
              )
                ((M = P), (P = U));
              for (;;) {
                if (P === e) break t;
                if (
                  (M === n && ++k === l && (f = i),
                  M === o && ++E === r && (p = i),
                  (U = P.nextSibling) !== null)
                )
                  break;
                ((P = M), (M = P.parentNode));
              }
              P = U;
            }
            n = f === -1 || p === -1 ? null : { start: f, end: p };
          } else n = null;
        }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (
      mi = { focusedElem: e, selectionRange: n }, Bl = !1, X = t;
      X !== null;
    )
      if (((t = X), (e = t.child), (t.subtreeFlags & 1028) !== 0 && e !== null))
        ((e.return = t), (X = e));
      else
        for (; X !== null;) {
          t = X;
          try {
            var Y = t.alternate;
            if ((t.flags & 1024) !== 0)
              switch (t.tag) {
                case 0:
                case 11:
                case 15:
                  break;
                case 1:
                  if (Y !== null) {
                    var K = Y.memoizedProps,
                      st = Y.memoizedState,
                      x = t.stateNode,
                      m = x.getSnapshotBeforeUpdate(
                        t.elementType === t.type ? K : sn(t.type, K),
                        st,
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
          } catch (I) {
            ot(t, t.return, I);
          }
          if (((e = t.sibling), e !== null)) {
            ((e.return = t.return), (X = e));
            break;
          }
          X = t.return;
        }
    return ((Y = Mu), (Mu = !1), Y);
  }
  function _l(e, t, n) {
    var r = t.updateQueue;
    if (((r = r !== null ? r.lastEffect : null), r !== null)) {
      var l = (r = r.next);
      do {
        if ((l.tag & e) === e) {
          var o = l.destroy;
          ((l.destroy = void 0), o !== void 0 && ts(t, n, o));
        }
        l = l.next;
      } while (l !== r);
    }
  }
  function Eo(e, t) {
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
  function ns(e) {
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
  function Eu(e) {
    var t = e.alternate;
    (t !== null && ((e.alternate = null), Eu(t)),
      (e.child = null),
      (e.deletions = null),
      (e.sibling = null),
      e.tag === 5 &&
        ((t = e.stateNode),
        t !== null &&
          (delete t[wn],
          delete t[Sl],
          delete t[yi],
          delete t[kd],
          delete t[Sd])),
      (e.stateNode = null),
      (e.return = null),
      (e.dependencies = null),
      (e.memoizedProps = null),
      (e.memoizedState = null),
      (e.pendingProps = null),
      (e.stateNode = null),
      (e.updateQueue = null));
  }
  function bu(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 4;
  }
  function Tu(e) {
    e: for (;;) {
      for (; e.sibling === null;) {
        if (e.return === null || bu(e.return)) return null;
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
  function rs(e, t, n) {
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
            n != null || t.onclick !== null || (t.onclick = ro)));
    else if (r !== 4 && ((e = e.child), e !== null))
      for (rs(e, t, n), e = e.sibling; e !== null;)
        (rs(e, t, n), (e = e.sibling));
  }
  function ls(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6)
      ((e = e.stateNode), t ? n.insertBefore(e, t) : n.appendChild(e));
    else if (r !== 4 && ((e = e.child), e !== null))
      for (ls(e, t, n), e = e.sibling; e !== null;)
        (ls(e, t, n), (e = e.sibling));
  }
  var yt = null,
    an = !1;
  function Gn(e, t, n) {
    for (n = n.child; n !== null;) (Pu(e, t, n), (n = n.sibling));
  }
  function Pu(e, t, n) {
    if (ye && typeof ye.onCommitFiberUnmount == "function")
      try {
        ye.onCommitFiberUnmount(Ze, n);
      } catch {}
    switch (n.tag) {
      case 5:
        Ct || Ur(n, t);
      case 6:
        var r = yt,
          l = an;
        ((yt = null),
          Gn(e, t, n),
          (yt = r),
          (an = l),
          yt !== null &&
            (an
              ? ((e = yt),
                (n = n.stateNode),
                e.nodeType === 8
                  ? e.parentNode.removeChild(n)
                  : e.removeChild(n))
              : yt.removeChild(n.stateNode)));
        break;
      case 18:
        yt !== null &&
          (an
            ? ((e = yt),
              (n = n.stateNode),
              e.nodeType === 8
                ? gi(e.parentNode, n)
                : e.nodeType === 1 && gi(e, n),
              dl(e))
            : gi(yt, n.stateNode));
        break;
      case 4:
        ((r = yt),
          (l = an),
          (yt = n.stateNode.containerInfo),
          (an = !0),
          Gn(e, t, n),
          (yt = r),
          (an = l));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        if (
          !Ct &&
          ((r = n.updateQueue), r !== null && ((r = r.lastEffect), r !== null))
        ) {
          l = r = r.next;
          do {
            var o = l,
              i = o.destroy;
            ((o = o.tag),
              i !== void 0 && ((o & 2) !== 0 || (o & 4) !== 0) && ts(n, t, i),
              (l = l.next));
          } while (l !== r);
        }
        Gn(e, t, n);
        break;
      case 1:
        if (
          !Ct &&
          (Ur(n, t),
          (r = n.stateNode),
          typeof r.componentWillUnmount == "function")
        )
          try {
            ((r.props = n.memoizedProps),
              (r.state = n.memoizedState),
              r.componentWillUnmount());
          } catch (f) {
            ot(n, t, f);
          }
        Gn(e, t, n);
        break;
      case 21:
        Gn(e, t, n);
        break;
      case 22:
        n.mode & 1
          ? ((Ct = (r = Ct) || n.memoizedState !== null), Gn(e, t, n), (Ct = r))
          : Gn(e, t, n);
        break;
      default:
        Gn(e, t, n);
    }
  }
  function zu(e) {
    var t = e.updateQueue;
    if (t !== null) {
      e.updateQueue = null;
      var n = e.stateNode;
      (n === null && (n = e.stateNode = new Ad()),
        t.forEach(function (r) {
          var l = Qd.bind(null, e, r);
          n.has(r) || (n.add(r), r.then(l, l));
        }));
    }
  }
  function un(e, t) {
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
                ((yt = f.stateNode), (an = !1));
                break e;
              case 3:
                ((yt = f.stateNode.containerInfo), (an = !0));
                break e;
              case 4:
                ((yt = f.stateNode.containerInfo), (an = !0));
                break e;
            }
            f = f.return;
          }
          if (yt === null) throw Error(d(160));
          (Pu(o, i, l), (yt = null), (an = !1));
          var p = l.alternate;
          (p !== null && (p.return = null), (l.return = null));
        } catch (k) {
          ot(l, t, k);
        }
      }
    if (t.subtreeFlags & 12854)
      for (t = t.child; t !== null;) (Ru(t, e), (t = t.sibling));
  }
  function Ru(e, t) {
    var n = e.alternate,
      r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if ((un(t, e), Nn(e), r & 4)) {
          try {
            (_l(3, e, e.return), Eo(3, e));
          } catch (K) {
            ot(e, e.return, K);
          }
          try {
            _l(5, e, e.return);
          } catch (K) {
            ot(e, e.return, K);
          }
        }
        break;
      case 1:
        (un(t, e), Nn(e), r & 512 && n !== null && Ur(n, n.return));
        break;
      case 5:
        if (
          (un(t, e),
          Nn(e),
          r & 512 && n !== null && Ur(n, n.return),
          e.flags & 32)
        ) {
          var l = e.stateNode;
          try {
            jn(l, "");
          } catch (K) {
            ot(e, e.return, K);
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
                wt(l, o),
                Dt(f, i));
              var k = Dt(f, o);
              for (i = 0; i < p.length; i += 2) {
                var E = p[i],
                  P = p[i + 1];
                E === "style"
                  ? Yr(l, P)
                  : E === "dangerouslySetInnerHTML"
                    ? lr(l, P)
                    : E === "children"
                      ? jn(l, P)
                      : xe(l, E, P, k);
              }
              switch (f) {
                case "input":
                  Pe(l, o);
                  break;
                case "textarea":
                  fn(l, o);
                  break;
                case "select":
                  var M = l._wrapperState.wasMultiple;
                  l._wrapperState.wasMultiple = !!o.multiple;
                  var U = o.value;
                  U != null
                    ? kt(l, !!o.multiple, U, !1)
                    : M !== !!o.multiple &&
                      (o.defaultValue != null
                        ? kt(l, !!o.multiple, o.defaultValue, !0)
                        : kt(l, !!o.multiple, o.multiple ? [] : "", !1));
              }
              l[Sl] = o;
            } catch (K) {
              ot(e, e.return, K);
            }
        }
        break;
      case 6:
        if ((un(t, e), Nn(e), r & 4)) {
          if (e.stateNode === null) throw Error(d(162));
          ((l = e.stateNode), (o = e.memoizedProps));
          try {
            l.nodeValue = o;
          } catch (K) {
            ot(e, e.return, K);
          }
        }
        break;
      case 3:
        if (
          (un(t, e), Nn(e), r & 4 && n !== null && n.memoizedState.isDehydrated)
        )
          try {
            dl(t.containerInfo);
          } catch (K) {
            ot(e, e.return, K);
          }
        break;
      case 4:
        (un(t, e), Nn(e));
        break;
      case 13:
        (un(t, e),
          Nn(e),
          (l = e.child),
          l.flags & 8192 &&
            ((o = l.memoizedState !== null),
            (l.stateNode.isHidden = o),
            !o ||
              (l.alternate !== null && l.alternate.memoizedState !== null) ||
              (ss = j())),
          r & 4 && zu(e));
        break;
      case 22:
        if (
          ((E = n !== null && n.memoizedState !== null),
          e.mode & 1 ? ((Ct = (k = Ct) || E), un(t, e), (Ct = k)) : un(t, e),
          Nn(e),
          r & 8192)
        ) {
          if (
            ((k = e.memoizedState !== null),
            (e.stateNode.isHidden = k) && !E && (e.mode & 1) !== 0)
          )
            for (X = e, E = e.child; E !== null;) {
              for (P = X = E; X !== null;) {
                switch (((M = X), (U = M.child), M.tag)) {
                  case 0:
                  case 11:
                  case 14:
                  case 15:
                    _l(4, M, M.return);
                    break;
                  case 1:
                    Ur(M, M.return);
                    var Y = M.stateNode;
                    if (typeof Y.componentWillUnmount == "function") {
                      ((r = M), (n = M.return));
                      try {
                        ((t = r),
                          (Y.props = t.memoizedProps),
                          (Y.state = t.memoizedState),
                          Y.componentWillUnmount());
                      } catch (K) {
                        ot(r, n, K);
                      }
                    }
                    break;
                  case 5:
                    Ur(M, M.return);
                    break;
                  case 22:
                    if (M.memoizedState !== null) {
                      Lu(P);
                      continue;
                    }
                }
                U !== null ? ((U.return = M), (X = U)) : Lu(P);
              }
              E = E.sibling;
            }
          e: for (E = null, P = e; ;) {
            if (P.tag === 5) {
              if (E === null) {
                E = P;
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
                        (f.style.display = en("display", i))));
                } catch (K) {
                  ot(e, e.return, K);
                }
              }
            } else if (P.tag === 6) {
              if (E === null)
                try {
                  P.stateNode.nodeValue = k ? "" : P.memoizedProps;
                } catch (K) {
                  ot(e, e.return, K);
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
              (E === P && (E = null), (P = P.return));
            }
            (E === P && (E = null),
              (P.sibling.return = P.return),
              (P = P.sibling));
          }
        }
        break;
      case 19:
        (un(t, e), Nn(e), r & 4 && zu(e));
        break;
      case 21:
        break;
      default:
        (un(t, e), Nn(e));
    }
  }
  function Nn(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        e: {
          for (var n = e.return; n !== null;) {
            if (bu(n)) {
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
            r.flags & 32 && (jn(l, ""), (r.flags &= -33));
            var o = Tu(e);
            ls(e, o, l);
            break;
          case 3:
          case 4:
            var i = r.stateNode.containerInfo,
              f = Tu(e);
            rs(e, f, i);
            break;
          default:
            throw Error(d(161));
        }
      } catch (p) {
        ot(e, e.return, p);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function $d(e, t, n) {
    ((X = e), _u(e));
  }
  function _u(e, t, n) {
    for (var r = (e.mode & 1) !== 0; X !== null;) {
      var l = X,
        o = l.child;
      if (l.tag === 22 && r) {
        var i = l.memoizedState !== null || Mo;
        if (!i) {
          var f = l.alternate,
            p = (f !== null && f.memoizedState !== null) || Ct;
          f = Mo;
          var k = Ct;
          if (((Mo = i), (Ct = p) && !k))
            for (X = l; X !== null;)
              ((i = X),
                (p = i.child),
                i.tag === 22 && i.memoizedState !== null
                  ? Du(l)
                  : p !== null
                    ? ((p.return = i), (X = p))
                    : Du(l));
          for (; o !== null;) ((X = o), _u(o), (o = o.sibling));
          ((X = l), (Mo = f), (Ct = k));
        }
        Iu(e);
      } else
        (l.subtreeFlags & 8772) !== 0 && o !== null
          ? ((o.return = l), (X = o))
          : Iu(e);
    }
  }
  function Iu(e) {
    for (; X !== null;) {
      var t = X;
      if ((t.flags & 8772) !== 0) {
        var n = t.alternate;
        try {
          if ((t.flags & 8772) !== 0)
            switch (t.tag) {
              case 0:
              case 11:
              case 15:
                Ct || Eo(5, t);
                break;
              case 1:
                var r = t.stateNode;
                if (t.flags & 4 && !Ct)
                  if (n === null) r.componentDidMount();
                  else {
                    var l =
                      t.elementType === t.type
                        ? n.memoizedProps
                        : sn(t.type, n.memoizedProps);
                    r.componentDidUpdate(
                      l,
                      n.memoizedState,
                      r.__reactInternalSnapshotBeforeUpdate,
                    );
                  }
                var o = t.updateQueue;
                o !== null && La(t, o, r);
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
                  La(t, i, n);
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
                    var E = k.memoizedState;
                    if (E !== null) {
                      var P = E.dehydrated;
                      P !== null && dl(P);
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
          Ct || (t.flags & 512 && ns(t));
        } catch (M) {
          ot(t, t.return, M);
        }
      }
      if (t === e) {
        X = null;
        break;
      }
      if (((n = t.sibling), n !== null)) {
        ((n.return = t.return), (X = n));
        break;
      }
      X = t.return;
    }
  }
  function Lu(e) {
    for (; X !== null;) {
      var t = X;
      if (t === e) {
        X = null;
        break;
      }
      var n = t.sibling;
      if (n !== null) {
        ((n.return = t.return), (X = n));
        break;
      }
      X = t.return;
    }
  }
  function Du(e) {
    for (; X !== null;) {
      var t = X;
      try {
        switch (t.tag) {
          case 0:
          case 11:
          case 15:
            var n = t.return;
            try {
              Eo(4, t);
            } catch (p) {
              ot(t, n, p);
            }
            break;
          case 1:
            var r = t.stateNode;
            if (typeof r.componentDidMount == "function") {
              var l = t.return;
              try {
                r.componentDidMount();
              } catch (p) {
                ot(t, l, p);
              }
            }
            var o = t.return;
            try {
              ns(t);
            } catch (p) {
              ot(t, o, p);
            }
            break;
          case 5:
            var i = t.return;
            try {
              ns(t);
            } catch (p) {
              ot(t, i, p);
            }
        }
      } catch (p) {
        ot(t, t.return, p);
      }
      if (t === e) {
        X = null;
        break;
      }
      var f = t.sibling;
      if (f !== null) {
        ((f.return = t.return), (X = f));
        break;
      }
      X = t.return;
    }
  }
  var Ud = Math.ceil,
    bo = q.ReactCurrentDispatcher,
    os = q.ReactCurrentOwner,
    Zt = q.ReactCurrentBatchConfig,
    Le = 0,
    pt = null,
    at = null,
    xt = 0,
    Ut = 0,
    Hr = Bn(0),
    ct = 0,
    Il = null,
    mr = 0,
    To = 0,
    is = 0,
    Ll = null,
    _t = null,
    ss = 0,
    Wr = 1 / 0,
    Ln = null,
    Po = !1,
    as = null,
    Zn = null,
    zo = !1,
    qn = null,
    Ro = 0,
    Dl = 0,
    us = null,
    _o = -1,
    Io = 0;
  function bt() {
    return (Le & 6) !== 0 ? j() : _o !== -1 ? _o : (_o = j());
  }
  function Jn(e) {
    return (e.mode & 1) === 0
      ? 1
      : (Le & 2) !== 0 && xt !== 0
        ? xt & -xt
        : jd.transition !== null
          ? (Io === 0 && (Io = Be()), Io)
          : ((e = je),
            e !== 0 ||
              ((e = window.event), (e = e === void 0 ? 16 : As(e.type))),
            e);
  }
  function cn(e, t, n, r) {
    if (50 < Dl) throw ((Dl = 0), (us = null), Error(d(185)));
    (Tt(e, n, r),
      ((Le & 2) === 0 || e !== pt) &&
        (e === pt && ((Le & 2) === 0 && (To |= n), ct === 4 && er(e, xt)),
        It(e, r),
        n === 1 &&
          Le === 0 &&
          (t.mode & 1) === 0 &&
          ((Wr = j() + 500), so && Yn())));
  }
  function It(e, t) {
    var n = e.callbackNode;
    dt(e, t);
    var r = tt(e, e === pt ? xt : 0);
    if (r === 0)
      (n !== null && ll(n), (e.callbackNode = null), (e.callbackPriority = 0));
    else if (((t = r & -r), e.callbackPriority !== t)) {
      if ((n != null && ll(n), t === 1))
        (e.tag === 0 ? Nd(Au.bind(null, e)) : Na(Au.bind(null, e)),
          xd(function () {
            (Le & 6) === 0 && Yn();
          }),
          (n = null));
      else {
        switch (ol(r)) {
          case 1:
            n = le;
            break;
          case 4:
            n = B;
            break;
          case 16:
            n = Se;
            break;
          case 536870912:
            n = ce;
            break;
          default:
            n = Se;
        }
        n = Xu(n, Fu.bind(null, e));
      }
      ((e.callbackPriority = t), (e.callbackNode = n));
    }
  }
  function Fu(e, t) {
    if (((_o = -1), (Io = 0), (Le & 6) !== 0)) throw Error(d(327));
    var n = e.callbackNode;
    if (Vr() && e.callbackNode !== n) return null;
    var r = tt(e, e === pt ? xt : 0);
    if (r === 0) return null;
    if ((r & 30) !== 0 || (r & e.expiredLanes) !== 0 || t) t = Lo(e, r);
    else {
      t = r;
      var l = Le;
      Le |= 2;
      var o = $u();
      (pt !== e || xt !== t) && ((Ln = null), (Wr = j() + 500), vr(e, t));
      do
        try {
          Vd();
          break;
        } catch (f) {
          Ou(e, f);
        }
      while (!0);
      (Ei(),
        (bo.current = o),
        (Le = l),
        at !== null ? (t = 0) : ((pt = null), (xt = 0), (t = ct)));
    }
    if (t !== 0) {
      if (
        (t === 2 && ((l = Ce(e)), l !== 0 && ((r = l), (t = cs(e, l)))),
        t === 1)
      )
        throw ((n = Il), vr(e, 0), er(e, r), It(e, j()), n);
      if (t === 6) er(e, r);
      else {
        if (
          ((l = e.current.alternate),
          (r & 30) === 0 &&
            !Hd(l) &&
            ((t = Lo(e, r)),
            t === 2 && ((o = Ce(e)), o !== 0 && ((r = o), (t = cs(e, o)))),
            t === 1))
        )
          throw ((n = Il), vr(e, 0), er(e, r), It(e, j()), n);
        switch (((e.finishedWork = l), (e.finishedLanes = r), t)) {
          case 0:
          case 1:
            throw Error(d(345));
          case 2:
            gr(e, _t, Ln);
            break;
          case 3:
            if (
              (er(e, r),
              (r & 130023424) === r && ((t = ss + 500 - j()), 10 < t))
            ) {
              if (tt(e, 0) !== 0) break;
              if (((l = e.suspendedLanes), (l & r) !== r)) {
                (bt(), (e.pingedLanes |= e.suspendedLanes & l));
                break;
              }
              e.timeoutHandle = vi(gr.bind(null, e, _t, Ln), t);
              break;
            }
            gr(e, _t, Ln);
            break;
          case 4:
            if ((er(e, r), (r & 4194240) === r)) break;
            for (t = e.eventTimes, l = -1; 0 < r;) {
              var i = 31 - Ie(r);
              ((o = 1 << i), (i = t[i]), i > l && (l = i), (r &= ~o));
            }
            if (
              ((r = l),
              (r = j() - r),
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
                            : 1960 * Ud(r / 1960)) - r),
              10 < r)
            ) {
              e.timeoutHandle = vi(gr.bind(null, e, _t, Ln), r);
              break;
            }
            gr(e, _t, Ln);
            break;
          case 5:
            gr(e, _t, Ln);
            break;
          default:
            throw Error(d(329));
        }
      }
    }
    return (It(e, j()), e.callbackNode === n ? Fu.bind(null, e) : null);
  }
  function cs(e, t) {
    var n = Ll;
    return (
      e.current.memoizedState.isDehydrated && (vr(e, t).flags |= 256),
      (e = Lo(e, t)),
      e !== 2 && ((t = _t), (_t = n), t !== null && ds(t)),
      e
    );
  }
  function ds(e) {
    _t === null ? (_t = e) : _t.push.apply(_t, e);
  }
  function Hd(e) {
    for (var t = e; ;) {
      if (t.flags & 16384) {
        var n = t.updateQueue;
        if (n !== null && ((n = n.stores), n !== null))
          for (var r = 0; r < n.length; r++) {
            var l = n[r],
              o = l.getSnapshot;
            l = l.value;
            try {
              if (!ln(o(), l)) return !1;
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
  function er(e, t) {
    for (
      t &= ~is,
        t &= ~To,
        e.suspendedLanes |= t,
        e.pingedLanes &= ~t,
        e = e.expirationTimes;
      0 < t;
    ) {
      var n = 31 - Ie(t),
        r = 1 << n;
      ((e[n] = -1), (t &= ~r));
    }
  }
  function Au(e) {
    if ((Le & 6) !== 0) throw Error(d(327));
    Vr();
    var t = tt(e, 0);
    if ((t & 1) === 0) return (It(e, j()), null);
    var n = Lo(e, t);
    if (e.tag !== 0 && n === 2) {
      var r = Ce(e);
      r !== 0 && ((t = r), (n = cs(e, r)));
    }
    if (n === 1) throw ((n = Il), vr(e, 0), er(e, t), It(e, j()), n);
    if (n === 6) throw Error(d(345));
    return (
      (e.finishedWork = e.current.alternate),
      (e.finishedLanes = t),
      gr(e, _t, Ln),
      It(e, j()),
      null
    );
  }
  function fs(e, t) {
    var n = Le;
    Le |= 1;
    try {
      return e(t);
    } finally {
      ((Le = n), Le === 0 && ((Wr = j() + 500), so && Yn()));
    }
  }
  function hr(e) {
    qn !== null && qn.tag === 0 && (Le & 6) === 0 && Vr();
    var t = Le;
    Le |= 1;
    var n = Zt.transition,
      r = je;
    try {
      if (((Zt.transition = null), (je = 1), e)) return e();
    } finally {
      ((je = r), (Zt.transition = n), (Le = t), (Le & 6) === 0 && Yn());
    }
  }
  function ps() {
    ((Ut = Hr.current), Ge(Hr));
  }
  function vr(e, t) {
    ((e.finishedWork = null), (e.finishedLanes = 0));
    var n = e.timeoutHandle;
    if ((n !== -1 && ((e.timeoutHandle = -1), yd(n)), at !== null))
      for (n = at.return; n !== null;) {
        var r = n;
        switch ((Si(r), r.tag)) {
          case 1:
            ((r = r.type.childContextTypes), r != null && oo());
            break;
          case 3:
            (Or(), Ge(Pt), Ge(St), Li());
            break;
          case 5:
            _i(r);
            break;
          case 4:
            Or();
            break;
          case 13:
            Ge(nt);
            break;
          case 19:
            Ge(nt);
            break;
          case 10:
            bi(r.type._context);
            break;
          case 22:
          case 23:
            ps();
        }
        n = n.return;
      }
    if (
      ((pt = e),
      (at = e = tr(e.current, null)),
      (xt = Ut = t),
      (ct = 0),
      (Il = null),
      (is = To = mr = 0),
      (_t = Ll = null),
      dr !== null)
    ) {
      for (t = 0; t < dr.length; t++)
        if (((n = dr[t]), (r = n.interleaved), r !== null)) {
          n.interleaved = null;
          var l = r.next,
            o = n.pending;
          if (o !== null) {
            var i = o.next;
            ((o.next = l), (r.next = i));
          }
          n.pending = r;
        }
      dr = null;
    }
    return e;
  }
  function Ou(e, t) {
    do {
      var n = at;
      try {
        if ((Ei(), (yo.current = So), xo)) {
          for (var r = rt.memoizedState; r !== null;) {
            var l = r.queue;
            (l !== null && (l.pending = null), (r = r.next));
          }
          xo = !1;
        }
        if (
          ((pr = 0),
          (ft = ut = rt = null),
          (bl = !1),
          (Tl = 0),
          (os.current = null),
          n === null || n.return === null)
        ) {
          ((ct = 1), (Il = t), (at = null));
          break;
        }
        e: {
          var o = e,
            i = n.return,
            f = n,
            p = t;
          if (
            ((t = xt),
            (f.flags |= 32768),
            p !== null && typeof p == "object" && typeof p.then == "function")
          ) {
            var k = p,
              E = f,
              P = E.tag;
            if ((E.mode & 1) === 0 && (P === 0 || P === 11 || P === 15)) {
              var M = E.alternate;
              M
                ? ((E.updateQueue = M.updateQueue),
                  (E.memoizedState = M.memoizedState),
                  (E.lanes = M.lanes))
                : ((E.updateQueue = null), (E.memoizedState = null));
            }
            var U = cu(i);
            if (U !== null) {
              ((U.flags &= -257),
                du(U, i, f, o, t),
                U.mode & 1 && uu(o, k, t),
                (t = U),
                (p = k));
              var Y = t.updateQueue;
              if (Y === null) {
                var K = new Set();
                (K.add(p), (t.updateQueue = K));
              } else Y.add(p);
              break e;
            } else {
              if ((t & 1) === 0) {
                (uu(o, k, t), ms());
                break e;
              }
              p = Error(d(426));
            }
          } else if (qe && f.mode & 1) {
            var st = cu(i);
            if (st !== null) {
              ((st.flags & 65536) === 0 && (st.flags |= 256),
                du(st, i, f, o, t),
                Ci($r(p, f)));
              break e;
            }
          }
          ((o = p = $r(p, f)),
            ct !== 4 && (ct = 2),
            Ll === null ? (Ll = [o]) : Ll.push(o),
            (o = i));
          do {
            switch (o.tag) {
              case 3:
                ((o.flags |= 65536), (t &= -t), (o.lanes |= t));
                var x = su(o, p, t);
                Ia(o, x);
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
                      (Zn === null || !Zn.has(w))))
                ) {
                  ((o.flags |= 65536), (t &= -t), (o.lanes |= t));
                  var I = au(o, f, t);
                  Ia(o, I);
                  break e;
                }
            }
            o = o.return;
          } while (o !== null);
        }
        Hu(n);
      } catch (G) {
        ((t = G), at === n && n !== null && (at = n = n.return));
        continue;
      }
      break;
    } while (!0);
  }
  function $u() {
    var e = bo.current;
    return ((bo.current = So), e === null ? So : e);
  }
  function ms() {
    ((ct === 0 || ct === 3 || ct === 2) && (ct = 4),
      pt === null ||
        ((mr & 268435455) === 0 && (To & 268435455) === 0) ||
        er(pt, xt));
  }
  function Lo(e, t) {
    var n = Le;
    Le |= 2;
    var r = $u();
    (pt !== e || xt !== t) && ((Ln = null), vr(e, t));
    do
      try {
        Wd();
        break;
      } catch (l) {
        Ou(e, l);
      }
    while (!0);
    if ((Ei(), (Le = n), (bo.current = r), at !== null)) throw Error(d(261));
    return ((pt = null), (xt = 0), ct);
  }
  function Wd() {
    for (; at !== null;) Uu(at);
  }
  function Vd() {
    for (; at !== null && !Wl();) Uu(at);
  }
  function Uu(e) {
    var t = Bu(e.alternate, e, Ut);
    ((e.memoizedProps = e.pendingProps),
      t === null ? Hu(e) : (at = t),
      (os.current = null));
  }
  function Hu(e) {
    var t = e;
    do {
      var n = t.alternate;
      if (((e = t.return), (t.flags & 32768) === 0)) {
        if (((n = Dd(n, t, Ut)), n !== null)) {
          at = n;
          return;
        }
      } else {
        if (((n = Fd(n, t)), n !== null)) {
          ((n.flags &= 32767), (at = n));
          return;
        }
        if (e !== null)
          ((e.flags |= 32768), (e.subtreeFlags = 0), (e.deletions = null));
        else {
          ((ct = 6), (at = null));
          return;
        }
      }
      if (((t = t.sibling), t !== null)) {
        at = t;
        return;
      }
      at = t = e;
    } while (t !== null);
    ct === 0 && (ct = 5);
  }
  function gr(e, t, n) {
    var r = je,
      l = Zt.transition;
    try {
      ((Zt.transition = null), (je = 1), Bd(e, t, n, r));
    } finally {
      ((Zt.transition = l), (je = r));
    }
    return null;
  }
  function Bd(e, t, n, r) {
    do Vr();
    while (qn !== null);
    if ((Le & 6) !== 0) throw Error(d(327));
    n = e.finishedWork;
    var l = e.finishedLanes;
    if (n === null) return null;
    if (((e.finishedWork = null), (e.finishedLanes = 0), n === e.current))
      throw Error(d(177));
    ((e.callbackNode = null), (e.callbackPriority = 0));
    var o = n.lanes | n.childLanes;
    if (
      (Vt(e, o),
      e === pt && ((at = pt = null), (xt = 0)),
      ((n.subtreeFlags & 2064) === 0 && (n.flags & 2064) === 0) ||
        zo ||
        ((zo = !0),
        Xu(Se, function () {
          return (Vr(), null);
        })),
      (o = (n.flags & 15990) !== 0),
      (n.subtreeFlags & 15990) !== 0 || o)
    ) {
      ((o = Zt.transition), (Zt.transition = null));
      var i = je;
      je = 1;
      var f = Le;
      ((Le |= 4),
        (os.current = null),
        Od(e, n),
        Ru(n, e),
        dd(mi),
        (Bl = !!pi),
        (mi = pi = null),
        (e.current = n),
        $d(n),
        N(),
        (Le = f),
        (je = i),
        (Zt.transition = o));
    } else e.current = n;
    if (
      (zo && ((zo = !1), (qn = e), (Ro = l)),
      (o = e.pendingLanes),
      o === 0 && (Zn = null),
      Ue(n.stateNode),
      It(e, j()),
      t !== null)
    )
      for (r = e.onRecoverableError, n = 0; n < t.length; n++)
        ((l = t[n]), r(l.value, { componentStack: l.stack, digest: l.digest }));
    if (Po) throw ((Po = !1), (e = as), (as = null), e);
    return (
      (Ro & 1) !== 0 && e.tag !== 0 && Vr(),
      (o = e.pendingLanes),
      (o & 1) !== 0 ? (e === us ? Dl++ : ((Dl = 0), (us = e))) : (Dl = 0),
      Yn(),
      null
    );
  }
  function Vr() {
    if (qn !== null) {
      var e = ol(Ro),
        t = Zt.transition,
        n = je;
      try {
        if (((Zt.transition = null), (je = 16 > e ? 16 : e), qn === null))
          var r = !1;
        else {
          if (((e = qn), (qn = null), (Ro = 0), (Le & 6) !== 0))
            throw Error(d(331));
          var l = Le;
          for (Le |= 4, X = e.current; X !== null;) {
            var o = X,
              i = o.child;
            if ((X.flags & 16) !== 0) {
              var f = o.deletions;
              if (f !== null) {
                for (var p = 0; p < f.length; p++) {
                  var k = f[p];
                  for (X = k; X !== null;) {
                    var E = X;
                    switch (E.tag) {
                      case 0:
                      case 11:
                      case 15:
                        _l(8, E, o);
                    }
                    var P = E.child;
                    if (P !== null) ((P.return = E), (X = P));
                    else
                      for (; X !== null;) {
                        E = X;
                        var M = E.sibling,
                          U = E.return;
                        if ((Eu(E), E === k)) {
                          X = null;
                          break;
                        }
                        if (M !== null) {
                          ((M.return = U), (X = M));
                          break;
                        }
                        X = U;
                      }
                  }
                }
                var Y = o.alternate;
                if (Y !== null) {
                  var K = Y.child;
                  if (K !== null) {
                    Y.child = null;
                    do {
                      var st = K.sibling;
                      ((K.sibling = null), (K = st));
                    } while (K !== null);
                  }
                }
                X = o;
              }
            }
            if ((o.subtreeFlags & 2064) !== 0 && i !== null)
              ((i.return = o), (X = i));
            else
              e: for (; X !== null;) {
                if (((o = X), (o.flags & 2048) !== 0))
                  switch (o.tag) {
                    case 0:
                    case 11:
                    case 15:
                      _l(9, o, o.return);
                  }
                var x = o.sibling;
                if (x !== null) {
                  ((x.return = o.return), (X = x));
                  break e;
                }
                X = o.return;
              }
          }
          var m = e.current;
          for (X = m; X !== null;) {
            i = X;
            var w = i.child;
            if ((i.subtreeFlags & 2064) !== 0 && w !== null)
              ((w.return = i), (X = w));
            else
              e: for (i = m; X !== null;) {
                if (((f = X), (f.flags & 2048) !== 0))
                  try {
                    switch (f.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Eo(9, f);
                    }
                  } catch (G) {
                    ot(f, f.return, G);
                  }
                if (f === i) {
                  X = null;
                  break e;
                }
                var I = f.sibling;
                if (I !== null) {
                  ((I.return = f.return), (X = I));
                  break e;
                }
                X = f.return;
              }
          }
          if (
            ((Le = l),
            Yn(),
            ye && typeof ye.onPostCommitFiberRoot == "function")
          )
            try {
              ye.onPostCommitFiberRoot(Ze, e);
            } catch {}
          r = !0;
        }
        return r;
      } finally {
        ((je = n), (Zt.transition = t));
      }
    }
    return !1;
  }
  function Wu(e, t, n) {
    ((t = $r(n, t)),
      (t = su(e, t, 1)),
      (e = Kn(e, t, 1)),
      (t = bt()),
      e !== null && (Tt(e, 1, t), It(e, t)));
  }
  function ot(e, t, n) {
    if (e.tag === 3) Wu(e, e, n);
    else
      for (; t !== null;) {
        if (t.tag === 3) {
          Wu(t, e, n);
          break;
        } else if (t.tag === 1) {
          var r = t.stateNode;
          if (
            typeof t.type.getDerivedStateFromError == "function" ||
            (typeof r.componentDidCatch == "function" &&
              (Zn === null || !Zn.has(r)))
          ) {
            ((e = $r(n, e)),
              (e = au(t, e, 1)),
              (t = Kn(t, e, 1)),
              (e = bt()),
              t !== null && (Tt(t, 1, e), It(t, e)));
            break;
          }
        }
        t = t.return;
      }
  }
  function Xd(e, t, n) {
    var r = e.pingCache;
    (r !== null && r.delete(t),
      (t = bt()),
      (e.pingedLanes |= e.suspendedLanes & n),
      pt === e &&
        (xt & n) === n &&
        (ct === 4 || (ct === 3 && (xt & 130023424) === xt && 500 > j() - ss)
          ? vr(e, 0)
          : (is |= n)),
      It(e, t));
  }
  function Vu(e, t) {
    t === 0 &&
      ((e.mode & 1) === 0
        ? (t = 1)
        : ((t = Qe), (Qe <<= 1), (Qe & 130023424) === 0 && (Qe = 4194304)));
    var n = bt();
    ((e = Rn(e, t)), e !== null && (Tt(e, t, n), It(e, n)));
  }
  function Yd(e) {
    var t = e.memoizedState,
      n = 0;
    (t !== null && (n = t.retryLane), Vu(e, n));
  }
  function Qd(e, t) {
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
    (r !== null && r.delete(t), Vu(e, n));
  }
  var Bu;
  Bu = function (e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps || Pt.current) Rt = !0;
      else {
        if ((e.lanes & n) === 0 && (t.flags & 128) === 0)
          return ((Rt = !1), Ld(e, t, n));
        Rt = (e.flags & 131072) !== 0;
      }
    else ((Rt = !1), qe && (t.flags & 1048576) !== 0 && ja(t, uo, t.index));
    switch (((t.lanes = 0), t.tag)) {
      case 2:
        var r = t.type;
        (Co(e, t), (e = t.pendingProps));
        var l = Rr(t, St.current);
        (Ar(t, n), (l = Ai(null, t, r, e, l, n)));
        var o = Oi();
        return (
          (t.flags |= 1),
          typeof l == "object" &&
          l !== null &&
          typeof l.render == "function" &&
          l.$$typeof === void 0
            ? ((t.tag = 1),
              (t.memoizedState = null),
              (t.updateQueue = null),
              zt(r) ? ((o = !0), io(t)) : (o = !1),
              (t.memoizedState =
                l.state !== null && l.state !== void 0 ? l.state : null),
              zi(t),
              (l.updater = No),
              (t.stateNode = l),
              (l._reactInternals = t),
              Bi(t, r, e, n),
              (t = Ki(null, t, r, !0, o, n)))
            : ((t.tag = 0), qe && o && ki(t), Et(null, t, l, n), (t = t.child)),
          t
        );
      case 16:
        r = t.elementType;
        e: {
          switch (
            (Co(e, t),
            (e = t.pendingProps),
            (l = r._init),
            (r = l(r._payload)),
            (t.type = r),
            (l = t.tag = Gd(r)),
            (e = sn(r, e)),
            l)
          ) {
            case 0:
              t = Qi(null, t, r, e, n);
              break e;
            case 1:
              t = gu(null, t, r, e, n);
              break e;
            case 11:
              t = fu(null, t, r, e, n);
              break e;
            case 14:
              t = pu(null, t, r, sn(r.type, e), n);
              break e;
          }
          throw Error(d(306, r, ""));
        }
        return t;
      case 0:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : sn(r, l)),
          Qi(e, t, r, l, n)
        );
      case 1:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : sn(r, l)),
          gu(e, t, r, l, n)
        );
      case 3:
        e: {
          if ((yu(t), e === null)) throw Error(d(387));
          ((r = t.pendingProps),
            (o = t.memoizedState),
            (l = o.element),
            _a(e, t),
            vo(t, r, null, n));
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
              ((l = $r(Error(d(423)), t)), (t = xu(e, t, r, n, l)));
              break e;
            } else if (r !== l) {
              ((l = $r(Error(d(424)), t)), (t = xu(e, t, r, n, l)));
              break e;
            } else
              for (
                $t = Vn(t.stateNode.containerInfo.firstChild),
                  Ot = t,
                  qe = !0,
                  on = null,
                  n = za(t, null, r, n),
                  t.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 4096), (n = n.sibling));
          else {
            if ((Lr(), r === l)) {
              t = In(e, t, n);
              break e;
            }
            Et(e, t, r, n);
          }
          t = t.child;
        }
        return t;
      case 5:
        return (
          Da(t),
          e === null && ji(t),
          (r = t.type),
          (l = t.pendingProps),
          (o = e !== null ? e.memoizedProps : null),
          (i = l.children),
          hi(r, l) ? (i = null) : o !== null && hi(r, o) && (t.flags |= 32),
          vu(e, t),
          Et(e, t, i, n),
          t.child
        );
      case 6:
        return (e === null && ji(t), null);
      case 13:
        return wu(e, t, n);
      case 4:
        return (
          Ri(t, t.stateNode.containerInfo),
          (r = t.pendingProps),
          e === null ? (t.child = Dr(t, null, r, n)) : Et(e, t, r, n),
          t.child
        );
      case 11:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : sn(r, l)),
          fu(e, t, r, l, n)
        );
      case 7:
        return (Et(e, t, t.pendingProps, n), t.child);
      case 8:
        return (Et(e, t, t.pendingProps.children, n), t.child);
      case 12:
        return (Et(e, t, t.pendingProps.children, n), t.child);
      case 10:
        e: {
          if (
            ((r = t.type._context),
            (l = t.pendingProps),
            (o = t.memoizedProps),
            (i = l.value),
            Xe(po, r._currentValue),
            (r._currentValue = i),
            o !== null)
          )
            if (ln(o.value, i)) {
              if (o.children === l.children && !Pt.current) {
                t = In(e, t, n);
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
                        ((p = _n(-1, n & -n)), (p.tag = 2));
                        var k = o.updateQueue;
                        if (k !== null) {
                          k = k.shared;
                          var E = k.pending;
                          (E === null
                            ? (p.next = p)
                            : ((p.next = E.next), (E.next = p)),
                            (k.pending = p));
                        }
                      }
                      ((o.lanes |= n),
                        (p = o.alternate),
                        p !== null && (p.lanes |= n),
                        Ti(o.return, n, t),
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
                    Ti(i, n, t),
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
          (Et(e, t, l.children, n), (t = t.child));
        }
        return t;
      case 9:
        return (
          (l = t.type),
          (r = t.pendingProps.children),
          Ar(t, n),
          (l = Kt(l)),
          (r = r(l)),
          (t.flags |= 1),
          Et(e, t, r, n),
          t.child
        );
      case 14:
        return (
          (r = t.type),
          (l = sn(r, t.pendingProps)),
          (l = sn(r.type, l)),
          pu(e, t, r, l, n)
        );
      case 15:
        return mu(e, t, t.type, t.pendingProps, n);
      case 17:
        return (
          (r = t.type),
          (l = t.pendingProps),
          (l = t.elementType === r ? l : sn(r, l)),
          Co(e, t),
          (t.tag = 1),
          zt(r) ? ((e = !0), io(t)) : (e = !1),
          Ar(t, n),
          ou(t, r, l),
          Bi(t, r, l, n),
          Ki(null, t, r, !0, e, n)
        );
      case 19:
        return Su(e, t, n);
      case 22:
        return hu(e, t, n);
    }
    throw Error(d(156, t.tag));
  };
  function Xu(e, t) {
    return rl(e, t);
  }
  function Kd(e, t, n, r) {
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
  function qt(e, t, n, r) {
    return new Kd(e, t, n, r);
  }
  function hs(e) {
    return ((e = e.prototype), !(!e || !e.isReactComponent));
  }
  function Gd(e) {
    if (typeof e == "function") return hs(e) ? 1 : 0;
    if (e != null) {
      if (((e = e.$$typeof), e === Te)) return 11;
      if (e === Je) return 14;
    }
    return 2;
  }
  function tr(e, t) {
    var n = e.alternate;
    return (
      n === null
        ? ((n = qt(e.tag, t, e.key, e.mode)),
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
  function Do(e, t, n, r, l, o) {
    var i = 2;
    if (((r = e), typeof e == "function")) hs(e) && (i = 1);
    else if (typeof e == "string") i = 5;
    else
      e: switch (e) {
        case be:
          return yr(n.children, l, o, t);
        case re:
          ((i = 8), (l |= 8));
          break;
        case Re:
          return (
            (e = qt(12, n, t, l | 2)),
            (e.elementType = Re),
            (e.lanes = o),
            e
          );
        case me:
          return (
            (e = qt(13, n, t, l)),
            (e.elementType = me),
            (e.lanes = o),
            e
          );
        case De:
          return (
            (e = qt(19, n, t, l)),
            (e.elementType = De),
            (e.lanes = o),
            e
          );
        case ee:
          return Fo(n, l, o, t);
        default:
          if (typeof e == "object" && e !== null)
            switch (e.$$typeof) {
              case de:
                i = 10;
                break e;
              case pe:
                i = 9;
                break e;
              case Te:
                i = 11;
                break e;
              case Je:
                i = 14;
                break e;
              case R:
                ((i = 16), (r = null));
                break e;
            }
          throw Error(d(130, e == null ? e : typeof e, ""));
      }
    return (
      (t = qt(i, n, t, l)),
      (t.elementType = e),
      (t.type = r),
      (t.lanes = o),
      t
    );
  }
  function yr(e, t, n, r) {
    return ((e = qt(7, e, r, t)), (e.lanes = n), e);
  }
  function Fo(e, t, n, r) {
    return (
      (e = qt(22, e, r, t)),
      (e.elementType = ee),
      (e.lanes = n),
      (e.stateNode = { isHidden: !1 }),
      e
    );
  }
  function vs(e, t, n) {
    return ((e = qt(6, e, null, t)), (e.lanes = n), e);
  }
  function gs(e, t, n) {
    return (
      (t = qt(4, e.children !== null ? e.children : [], e.key, t)),
      (t.lanes = n),
      (t.stateNode = {
        containerInfo: e.containerInfo,
        pendingChildren: null,
        implementation: e.implementation,
      }),
      t
    );
  }
  function Zd(e, t, n, r, l) {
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
      (this.eventTimes = Ft(0)),
      (this.expirationTimes = Ft(-1)),
      (this.entangledLanes =
        this.finishedLanes =
        this.mutableReadLanes =
        this.expiredLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = Ft(0)),
      (this.identifierPrefix = r),
      (this.onRecoverableError = l),
      (this.mutableSourceEagerHydrationData = null));
  }
  function ys(e, t, n, r, l, o, i, f, p) {
    return (
      (e = new Zd(e, t, n, f, p)),
      t === 1 ? ((t = 1), o === !0 && (t |= 8)) : (t = 0),
      (o = qt(3, null, null, t)),
      (e.current = o),
      (o.stateNode = e),
      (o.memoizedState = {
        element: r,
        isDehydrated: n,
        cache: null,
        transitions: null,
        pendingSuspenseBoundaries: null,
      }),
      zi(o),
      e
    );
  }
  function qd(e, t, n) {
    var r =
      3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: Oe,
      key: r == null ? null : "" + r,
      children: e,
      containerInfo: t,
      implementation: n,
    };
  }
  function Yu(e) {
    if (!e) return Xn;
    e = e._reactInternals;
    e: {
      if (nn(e) !== e || e.tag !== 1) throw Error(d(170));
      var t = e;
      do {
        switch (t.tag) {
          case 3:
            t = t.stateNode.context;
            break e;
          case 1:
            if (zt(t.type)) {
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
      if (zt(n)) return ka(e, n, t);
    }
    return t;
  }
  function Qu(e, t, n, r, l, o, i, f, p) {
    return (
      (e = ys(n, r, !0, e, l, o, i, f, p)),
      (e.context = Yu(null)),
      (n = e.current),
      (r = bt()),
      (l = Jn(n)),
      (o = _n(r, l)),
      (o.callback = t ?? null),
      Kn(n, o, l),
      (e.current.lanes = l),
      Tt(e, l, r),
      It(e, r),
      e
    );
  }
  function Ao(e, t, n, r) {
    var l = t.current,
      o = bt(),
      i = Jn(l);
    return (
      (n = Yu(n)),
      t.context === null ? (t.context = n) : (t.pendingContext = n),
      (t = _n(o, i)),
      (t.payload = { element: e }),
      (r = r === void 0 ? null : r),
      r !== null && (t.callback = r),
      (e = Kn(l, t, i)),
      e !== null && (cn(e, l, i, o), ho(e, l, i)),
      i
    );
  }
  function Oo(e) {
    if (((e = e.current), !e.child)) return null;
    switch (e.child.tag) {
      case 5:
        return e.child.stateNode;
      default:
        return e.child.stateNode;
    }
  }
  function Ku(e, t) {
    if (((e = e.memoizedState), e !== null && e.dehydrated !== null)) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function xs(e, t) {
    (Ku(e, t), (e = e.alternate) && Ku(e, t));
  }
  function Jd() {
    return null;
  }
  var Gu =
    typeof reportError == "function"
      ? reportError
      : function (e) {
          console.error(e);
        };
  function ws(e) {
    this._internalRoot = e;
  }
  (($o.prototype.render = ws.prototype.render =
    function (e) {
      var t = this._internalRoot;
      if (t === null) throw Error(d(409));
      Ao(e, t, null, null);
    }),
    ($o.prototype.unmount = ws.prototype.unmount =
      function () {
        var e = this._internalRoot;
        if (e !== null) {
          this._internalRoot = null;
          var t = e.containerInfo;
          (hr(function () {
            Ao(null, e, null, null);
          }),
            (t[bn] = null));
        }
      }));
  function $o(e) {
    this._internalRoot = e;
  }
  $o.prototype.unstable_scheduleHydration = function (e) {
    if (e) {
      var t = yn();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < Un.length && t !== 0 && t < Un[n].priority; n++);
      (Un.splice(n, 0, e), n === 0 && Ds(e));
    }
  };
  function ks(e) {
    return !(!e || (e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11));
  }
  function Uo(e) {
    return !(
      !e ||
      (e.nodeType !== 1 &&
        e.nodeType !== 9 &&
        e.nodeType !== 11 &&
        (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "))
    );
  }
  function Zu() {}
  function ef(e, t, n, r, l) {
    if (l) {
      if (typeof r == "function") {
        var o = r;
        r = function () {
          var k = Oo(i);
          o.call(k);
        };
      }
      var i = Qu(t, r, e, 0, null, !1, !1, "", Zu);
      return (
        (e._reactRootContainer = i),
        (e[bn] = i.current),
        wl(e.nodeType === 8 ? e.parentNode : e),
        hr(),
        i
      );
    }
    for (; (l = e.lastChild);) e.removeChild(l);
    if (typeof r == "function") {
      var f = r;
      r = function () {
        var k = Oo(p);
        f.call(k);
      };
    }
    var p = ys(e, 0, !1, null, null, !1, !1, "", Zu);
    return (
      (e._reactRootContainer = p),
      (e[bn] = p.current),
      wl(e.nodeType === 8 ? e.parentNode : e),
      hr(function () {
        Ao(t, p, n, r);
      }),
      p
    );
  }
  function Ho(e, t, n, r, l) {
    var o = n._reactRootContainer;
    if (o) {
      var i = o;
      if (typeof l == "function") {
        var f = l;
        l = function () {
          var p = Oo(i);
          f.call(p);
        };
      }
      Ao(t, i, e, l);
    } else i = ef(n, t, e, l, r);
    return Oo(i);
  }
  ((rn = function (e) {
    switch (e.tag) {
      case 3:
        var t = e.stateNode;
        if (t.current.memoizedState.isDehydrated) {
          var n = it(t.pendingLanes);
          n !== 0 &&
            (We(t, n | 1),
            It(t, j()),
            (Le & 6) === 0 && ((Wr = j() + 500), Yn()));
        }
        break;
      case 13:
        (hr(function () {
          var r = Rn(e, 1);
          if (r !== null) {
            var l = bt();
            cn(r, e, 1, l);
          }
        }),
          xs(e, 1));
    }
  }),
    (lt = function (e) {
      if (e.tag === 13) {
        var t = Rn(e, 134217728);
        if (t !== null) {
          var n = bt();
          cn(t, e, 134217728, n);
        }
        xs(e, 134217728);
      }
    }),
    (gt = function (e) {
      if (e.tag === 13) {
        var t = Jn(e),
          n = Rn(e, t);
        if (n !== null) {
          var r = bt();
          cn(n, e, t, r);
        }
        xs(e, t);
      }
    }),
    (yn = function () {
      return je;
    }),
    (Sr = function (e, t) {
      var n = je;
      try {
        return ((je = e), t());
      } finally {
        je = n;
      }
    }),
    (Cn = function (e, t, n) {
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
                var l = lo(r);
                if (!l) throw Error(d(90));
                (Ye(r), Pe(r, l));
              }
            }
          }
          break;
        case "textarea":
          fn(e, n);
          break;
        case "select":
          ((t = n.value), t != null && kt(e, !!n.multiple, t, !1));
      }
    }),
    (Ul = fs),
    (Kr = hr));
  var tf = { usingClientEntryPoint: !1, Events: [Nl, Pr, lo, $l, Qr, fs] },
    Fl = {
      findFiberByHostInstance: sr,
      bundleType: 0,
      version: "18.3.1",
      rendererPackageName: "react-dom",
    },
    nf = {
      bundleType: Fl.bundleType,
      version: Fl.version,
      rendererPackageName: Fl.rendererPackageName,
      rendererConfig: Fl.rendererConfig,
      overrideHookState: null,
      overrideHookStateDeletePath: null,
      overrideHookStateRenamePath: null,
      overrideProps: null,
      overridePropsDeletePath: null,
      overridePropsRenamePath: null,
      setErrorHandler: null,
      setSuspenseHandler: null,
      scheduleUpdate: null,
      currentDispatcherRef: q.ReactCurrentDispatcher,
      findHostInstanceByFiber: function (e) {
        return ((e = tl(e)), e === null ? null : e.stateNode);
      },
      findFiberByHostInstance: Fl.findFiberByHostInstance || Jd,
      findHostInstancesForRefresh: null,
      scheduleRefresh: null,
      scheduleRoot: null,
      setRefreshHandler: null,
      getCurrentFiber: null,
      reconcilerVersion: "18.3.1-next-f1338f8080-20240426",
    };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Wo = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Wo.isDisabled && Wo.supportsFiber)
      try {
        ((Ze = Wo.inject(nf)), (ye = Wo));
      } catch {}
  }
  return (
    (Lt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = tf),
    (Lt.createPortal = function (e, t) {
      var n =
        2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!ks(t)) throw Error(d(200));
      return qd(e, t, null, n);
    }),
    (Lt.createRoot = function (e, t) {
      if (!ks(e)) throw Error(d(299));
      var n = !1,
        r = "",
        l = Gu;
      return (
        t != null &&
          (t.unstable_strictMode === !0 && (n = !0),
          t.identifierPrefix !== void 0 && (r = t.identifierPrefix),
          t.onRecoverableError !== void 0 && (l = t.onRecoverableError)),
        (t = ys(e, 1, !1, null, null, n, !1, r, l)),
        (e[bn] = t.current),
        wl(e.nodeType === 8 ? e.parentNode : e),
        new ws(t)
      );
    }),
    (Lt.findDOMNode = function (e) {
      if (e == null) return null;
      if (e.nodeType === 1) return e;
      var t = e._reactInternals;
      if (t === void 0)
        throw typeof e.render == "function"
          ? Error(d(188))
          : ((e = Object.keys(e).join(",")), Error(d(268, e)));
      return ((e = tl(t)), (e = e === null ? null : e.stateNode), e);
    }),
    (Lt.flushSync = function (e) {
      return hr(e);
    }),
    (Lt.hydrate = function (e, t, n) {
      if (!Uo(t)) throw Error(d(200));
      return Ho(null, e, t, !0, n);
    }),
    (Lt.hydrateRoot = function (e, t, n) {
      if (!ks(e)) throw Error(d(405));
      var r = (n != null && n.hydratedSources) || null,
        l = !1,
        o = "",
        i = Gu;
      if (
        (n != null &&
          (n.unstable_strictMode === !0 && (l = !0),
          n.identifierPrefix !== void 0 && (o = n.identifierPrefix),
          n.onRecoverableError !== void 0 && (i = n.onRecoverableError)),
        (t = Qu(t, null, e, 1, n ?? null, l, !1, o, i)),
        (e[bn] = t.current),
        wl(e),
        r)
      )
        for (e = 0; e < r.length; e++)
          ((n = r[e]),
            (l = n._getVersion),
            (l = l(n._source)),
            t.mutableSourceEagerHydrationData == null
              ? (t.mutableSourceEagerHydrationData = [n, l])
              : t.mutableSourceEagerHydrationData.push(n, l));
      return new $o(t);
    }),
    (Lt.render = function (e, t, n) {
      if (!Uo(t)) throw Error(d(200));
      return Ho(null, e, t, !1, n);
    }),
    (Lt.unmountComponentAtNode = function (e) {
      if (!Uo(e)) throw Error(d(40));
      return e._reactRootContainer
        ? (hr(function () {
            Ho(null, null, e, !1, function () {
              ((e._reactRootContainer = null), (e[bn] = null));
            });
          }),
          !0)
        : !1;
    }),
    (Lt.unstable_batchedUpdates = fs),
    (Lt.unstable_renderSubtreeIntoContainer = function (e, t, n, r) {
      if (!Uo(n)) throw Error(d(200));
      if (e == null || e._reactInternals === void 0) throw Error(d(38));
      return Ho(e, t, n, !1, r);
    }),
    (Lt.version = "18.3.1-next-f1338f8080-20240426"),
    Lt
  );
}
var oc;
function df() {
  if (oc) return js.exports;
  oc = 1;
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
  return (u(), (js.exports = cf()), js.exports);
}
var ic;
function ff() {
  if (ic) return Vo;
  ic = 1;
  var u = df();
  return ((Vo.createRoot = u.createRoot), (Vo.hydrateRoot = u.hydrateRoot), Vo);
}
var pf = ff();
const mf = mc(pf);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const hf = (u) => u.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
  hc = (...u) =>
    u
      .filter((a, d, S) => !!a && a.trim() !== "" && S.indexOf(a) === d)
      .join(" ")
      .trim();
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var vf = {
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
 */ const gf = Xr.forwardRef(
  (
    {
      color: u = "currentColor",
      size: a = 24,
      strokeWidth: d = 2,
      absoluteStrokeWidth: S,
      className: v = "",
      children: h,
      iconNode: L,
      ...$
    },
    g,
  ) =>
    Xr.createElement(
      "svg",
      {
        ref: g,
        ...vf,
        width: a,
        height: a,
        stroke: u,
        strokeWidth: S ? (Number(d) * 24) / Number(a) : d,
        className: hc("lucide", v),
        ...$,
      },
      [
        ...L.map(([F, b]) => Xr.createElement(F, b)),
        ...(Array.isArray(h) ? h : [h]),
      ],
    ),
);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ne = (u, a) => {
  const d = Xr.forwardRef(({ className: S, ...v }, h) =>
    Xr.createElement(gf, {
      ref: h,
      iconNode: a,
      className: hc(`lucide-${hf(u)}`, S),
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
 */ const yf = Ne("Activity", [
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
 */ const vc = Ne("AppWindow", [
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
 */ const gc = Ne("Camera", [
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
 */ const yc = Ne("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const xf = Ne("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const wf = Ne("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const kf = Ne("CircleDot", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const xc = Ne("Crosshair", [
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
 */ const Sf = Ne("Download", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
  ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const wc = Ne("Gauge", [
  ["path", { d: "m12 14 4-4", key: "9kzdfg" }],
  ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0", key: "19p75a" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Nf = Ne("LoaderCircle", [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jf = Ne("Maximize2", [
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
 */ const Cf = Ne("MicOff", [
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
 */ const kc = Ne("Mic", [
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
 */ const Sc = Ne("Monitor", [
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
 */ const Mf = Ne("MousePointerClick", [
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
 */ const Ef = Ne("MousePointer", [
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
 */ const bf = Ne("Move", [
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
 */ const Tf = Ne("Palette", [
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
 */ const Pf = Ne("Pause", [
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
 */ const zf = Ne("Play", [
  ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Rf = Ne("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const _f = Ne("RefreshCw", [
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
 */ const If = Ne("RotateCcw", [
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
 */ const Lf = Ne("Scan", [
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
 */ const sc = Ne("Scissors", [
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
 */ const Df = Ne("Settings", [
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
 */ const Ff = Ne("ShieldAlert", [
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
 */ const Af = Ne("Smartphone", [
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
 */ const _s = Ne("Sparkles", [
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
 */ const Nc = Ne("Square", [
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
 */ const ac = Ne("Trash2", [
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
 */ const Of = Ne("Undo2", [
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
 */ const $f = Ne("Upload", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "17 8 12 3 7 8", key: "t8dd8p" }],
  ["line", { x1: "12", x2: "12", y1: "3", y2: "15", key: "widbto" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Uf = Ne("VideoOff", [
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
 */ const jc = Ne("Video", [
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
 */ const Hf = Ne("Volume2", [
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
 */ const Wf = Ne("VolumeX", [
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
 */ const Is = Ne("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }],
]);
/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const uc = Ne("ZoomIn", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65", key: "13gj7c" }],
  ["line", { x1: "11", x2: "11", y1: "8", y2: "14", key: "1vmskp" }],
  ["line", { x1: "8", x2: "14", y1: "11", y2: "11", key: "durymu" }],
]);
function cc() {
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
    let L = 0;
    for (; L < a.length - 2 && a[L + 1].t < h;) L++;
    const $ = a[L],
      g = a[L + 1],
      F = Math.max(1, g.t - $.t),
      b = Math.max(0, Math.min(1, (h - $.t) / F)),
      T = b * b * (3 - 2 * b),
      D = $.x + (g.x - $.x) * T,
      W = $.y + (g.y - $.y) * T;
    d.push({
      t: h,
      x: Number(D.toFixed(4)),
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
    d.sort((h, L) => h.t - L.t),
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
function Vf(u, a, d, S) {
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
    L = S < 2.2 ? 1 : S < 3.8 ? 2 : 1;
  (h.forEach((ne, xe) => {
    const q = d * ne.y,
      oe = xe === L;
    (oe &&
      ((u.fillStyle = "rgba(99, 102, 241, 0.18)"),
      u.beginPath(),
      u.roundRect(a * 0.018, q - d * 0.032, v - a * 0.036, d * 0.058, 10),
      u.fill(),
      (u.strokeStyle = "rgba(99, 102, 241, 0.5)"),
      u.stroke()),
      (u.fillStyle = oe ? "#a5b4fc" : "#94a3b8"),
      (u.font = `${oe ? "600" : "500"} ${Math.round(a * 0.0115)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(ne.label, a * 0.035, q + d * 0.004));
  }),
    (u.fillStyle = "#f8fafc"),
    (u.font = `700 ${Math.round(a * 0.02)}px -apple-system, BlinkMacSystemFont, sans-serif`),
    u.fillText(
      L === 2 ? "Growth Campaigns · Q4 Launch" : "Realtime Product Telemetry",
      v + a * 0.04,
      d * 0.15,
    ));
  const $ = a * 0.76,
    g = d * 0.135,
    F = a * 0.16,
    b = d * 0.075,
    T = S >= 7.15 && S <= 9.8;
  ((u.fillStyle = T ? "#10b981" : "#6366f1"),
    u.beginPath(),
    u.roundRect($, g, F, b, 10),
    u.fill(),
    (u.fillStyle = "#ffffff"),
    (u.font = `600 ${Math.round(a * 0.012)}px -apple-system, BlinkMacSystemFont, sans-serif`),
    u.fillText(
      T ? "✓ Production Live" : "⚡ Deploy v2.4",
      $ + a * 0.025,
      g + b * 0.62,
    ),
    [
      { title: "ACTIVE USERS", val: "128,490", delta: "+24.8%", x: 0.25 },
      { title: "CONVERSION RATE", val: "6.84%", delta: "+1.42%", x: 0.49 },
      { title: "LATENCY (P95)", val: "18.2 ms", delta: "-6.4 ms", x: 0.73 },
    ].forEach((ne, xe) => {
      const q = a * ne.x,
        oe = d * 0.26,
        Oe = a * 0.21,
        be = d * 0.21,
        re = xe === 1 && S >= 4.2 && S <= 6.2;
      ((u.fillStyle = re ? "#1e2436" : "#161923"),
        u.beginPath(),
        u.roundRect(q, oe, Oe, be, 14),
        u.fill(),
        (u.strokeStyle = re ? "#6366f1" : "#262b3c"),
        (u.lineWidth = re ? 2 : 1),
        u.stroke(),
        (u.fillStyle = "#94a3b8"),
        (u.font = `600 ${Math.round(a * 0.0095)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(ne.title, q + a * 0.018, oe + d * 0.055),
        (u.fillStyle = "#f8fafc"),
        (u.font = `700 ${Math.round(a * 0.022)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(ne.val, q + a * 0.018, oe + d * 0.13),
        (u.fillStyle = "#34d399"),
        (u.font = `600 ${Math.round(a * 0.011)}px -apple-system, BlinkMacSystemFont, sans-serif`),
        u.fillText(ne.delta, q + a * 0.018, oe + d * 0.175));
    }));
  const W = a * 0.25,
    ae = d * 0.52,
    A = a * 0.69,
    H = d * 0.39;
  ((u.fillStyle = "#161923"),
    u.beginPath(),
    u.roundRect(W, ae, A, H, 16),
    u.fill(),
    (u.strokeStyle = "#262b3c"),
    (u.lineWidth = 1),
    u.stroke(),
    u.save(),
    u.beginPath());
  const Z = 24;
  for (let ne = 0; ne <= Z; ne++) {
    const xe = W + a * 0.03 + (ne / Z) * (A - a * 0.06),
      q =
        Math.sin(ne * 0.45 + S * 1.8) * (H * 0.16) +
        Math.cos(ne * 0.22 - S * 0.9) * (H * 0.1),
      oe = ae + H * 0.56 - (ne / Z) * (H * 0.18) + q;
    ne === 0 ? u.moveTo(xe, oe) : u.lineTo(xe, oe);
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
      xe = d * 0.32,
      q = (a - ne) / 2,
      oe = (d - xe) / 2;
    ((u.fillStyle = "#1b2030"),
      u.beginPath(),
      u.roundRect(q, oe, ne, xe, 18),
      u.fill(),
      (u.strokeStyle = "#6366f1"),
      (u.lineWidth = 2),
      u.stroke(),
      (u.fillStyle = "#f8fafc"),
      (u.font = `700 ${Math.round(a * 0.016)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText("Confirm Production Rollout", q + a * 0.03, oe + d * 0.09),
      (u.fillStyle = "#94a3b8"),
      (u.font = `400 ${Math.round(a * 0.011)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(
        "All 14 edge regions passed health checks.",
        q + a * 0.03,
        oe + d * 0.15,
      ));
    const Oe = S >= 8.4;
    ((u.fillStyle = Oe ? "#10b981" : "#4f46e5"),
      u.beginPath(),
      u.roundRect(q + a * 0.03, oe + d * 0.2, ne - a * 0.06, d * 0.075, 10),
      u.fill(),
      (u.fillStyle = "#ffffff"),
      (u.font = `600 ${Math.round(a * 0.012)}px -apple-system, BlinkMacSystemFont, sans-serif`),
      u.fillText(
        Oe ? "✓ Deployed Successfully!" : "Confirm & Ship Now",
        q + a * 0.11,
        oe + d * 0.248,
      ));
  }
  u.restore();
}
const bs = [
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
  Ts = {
    mellow: { stiffness: 90, damping: 19, label: "柔和 (Mellow)" },
    smooth: { stiffness: 150, damping: 24, label: "丝滑 (Smooth)" },
    snappy: { stiffness: 240, damping: 29, label: "灵动 (Snappy)" },
    instant: { stiffness: 450, damping: 42, label: "快速 (Rapid)" },
  };
function Br(u, a, d, S, v, h) {
  const L = Math.min(h, 0.05),
    $ = -S * (u - d),
    g = -v * a,
    F = $ + g,
    b = a + F * L;
  return { value: u + b * L, velocity: b };
}
function dc(u, a) {
  const d = u.filter((L) => L.type === "down");
  if (d.length === 0) return [];
  const S = [],
    v = 0.25,
    h = 1.65;
  for (let L = 0; L < d.length; L++) {
    const $ = d[L],
      g = $.t / 1e3,
      F = Math.max(0, Number((g - v).toFixed(2))),
      b = Math.min(Math.max(a, g + 1), Number((g + h).toFixed(2))),
      T = S[S.length - 1];
    T && F <= T.endTime + 0.35
      ? ((T.endTime = Math.max(T.endTime, b)),
        Math.hypot($.x - T.targetX, $.y - T.targetY) > 0.14
          ? (T.mode = "follow-cursor")
          : ((T.targetX = Number(((T.targetX + $.x) / 2).toFixed(3))),
            (T.targetY = Number(((T.targetY + $.y) / 2).toFixed(3)))))
      : S.push({
          id: `zoom-${Date.now()}-${L}`,
          startTime: F,
          endTime: Math.max(F + 0.8, b),
          scale: 2,
          targetX: Number($.x.toFixed(3)),
          targetY: Number($.y.toFixed(3)),
          mode: "follow-cursor",
          label: `自动缩放 #${S.length + 1}`,
        });
  }
  return S;
}
function Ps(u, a) {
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
    L = u[Math.min(u.length - 1, S + 1)];
  let $ = h.x,
    g = h.y;
  if (L && L.t > h.t && d >= h.t && d <= L.t) {
    const W = (d - h.t) / (L.t - h.t);
    (($ = h.x + (L.x - h.x) * W), (g = h.y + (L.y - h.y) * W));
  }
  let F = null,
    b = $,
    T = g,
    D = !1;
  for (let W = S; W >= 0; W--) {
    const ae = d - u[W].t;
    if (ae > 600) break;
    if (u[W].type === "down" && ae >= 0) {
      ((F = ae), (b = u[W].x), (T = u[W].y), ae < 160 && (D = !0));
      break;
    }
  }
  return {
    x: $,
    y: g,
    isPressed: D,
    recentClickAgeMs: F,
    clickX: b,
    clickY: T,
  };
}
function Es(u, a, d, S = 1) {
  const v = Math.max(0.25, Math.min(8, S || 1)),
    h = Math.max(0, a),
    L = Math.max(h + 0.05, d),
    $ =
      u && u.length > 0
        ? [...u].sort((b, T) => b.startTime - T.startTime)
        : [{ id: "default-clip", startTime: h, endTime: L, speed: 1 }],
    g = [];
  let F = 0;
  for (const b of $) {
    if (b.deleted) continue;
    const T = Math.max(h, b.startTime),
      D = Math.min(L, b.endTime),
      W = D - T;
    if (W <= 0.001) continue;
    const A = Math.max(0.25, Math.min(8, b.speed || 1)) * v,
      H = W / A;
    (g.push({
      clipId: b.id,
      sourceStart: Number(T.toFixed(4)),
      sourceEnd: Number(D.toFixed(4)),
      sourceDuration: Number(W.toFixed(4)),
      effectiveSpeed: Number(A.toFixed(4)),
      outputStart: Number(F.toFixed(4)),
      outputEnd: Number((F + H).toFixed(4)),
      outputDuration: Number(H.toFixed(4)),
    }),
      (F += H));
  }
  return {
    slices: g,
    totalOutputDuration: Number(F.toFixed(4)),
    firstSourceTime: g.length > 0 ? g[0].sourceStart : h,
    lastSourceTime: g.length > 0 ? g[g.length - 1].sourceEnd : L,
  };
}
function zs(u, a) {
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
      const L = Math.max(0, d - h.outputStart);
      return {
        sourceTime: Math.min(h.sourceEnd, h.sourceStart + L * h.effectiveSpeed),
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
function Cc(u, a) {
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
      const L = Math.max(0, Math.min(h.sourceDuration, a - h.sourceStart));
      return {
        outputTime: h.outputStart + L / h.effectiveSpeed,
        snappedSourceTime: h.sourceStart + L,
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
function Bf(u, a, d, S) {
  if (u.slices.length === 0 || u.totalOutputDuration <= 0.001)
    return {
      sourceTime: u.firstSourceTime,
      outputTime: 0,
      effectiveSpeed: 1,
      discontinuity: !1,
      ended: !0,
    };
  const v = Cc(u, a),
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
  const L = zs(u, h),
    $ = v.wasInDeletedGap || L.sliceIndex !== v.sliceIndex;
  return {
    sourceTime: L.sourceTime,
    outputTime: h,
    effectiveSpeed: L.effectiveSpeed,
    discontinuity: $,
    ended: !1,
  };
}
function fc(u) {
  const {
    events: a,
    recordStartEpochMs: d,
    trackerStartEpochMs: S,
    captureBounds: v,
    areaCrop: h,
  } = u;
  if (!a || a.length === 0) return [];
  const L = d !== void 0 && S !== void 0 ? d - S : 0,
    $ = [];
  for (const g of a) {
    const F = g.epochMs !== void 0 && d !== void 0 ? g.epochMs - d : g.t - L;
    if (F < -50) continue;
    const b = Math.max(0, Number(F.toFixed(1)));
    if (g.inBounds === !1) continue;
    let T = g.x,
      D = g.y;
    (typeof g.relX == "number" &&
    typeof g.relY == "number" &&
    typeof g.screenW == "number" &&
    typeof g.screenH == "number" &&
    g.screenW > 1 &&
    g.screenH > 1
      ? ((T = g.relX / g.screenW), (D = g.relY / g.screenH))
      : typeof g.rawX == "number" &&
          typeof g.rawY == "number" &&
          typeof g.targetX == "number" &&
          typeof g.targetY == "number" &&
          typeof g.screenW == "number" &&
          typeof g.screenH == "number" &&
          g.screenW > 1 &&
          g.screenH > 1
        ? ((T = (g.rawX - g.targetX) / g.screenW),
          (D = (g.rawY - g.targetY) / g.screenH))
        : v &&
          v.width > 1 &&
          v.height > 1 &&
          typeof g.rawX == "number" &&
          typeof g.rawY == "number" &&
          ((T = (g.rawX - v.x) / v.width), (D = (g.rawY - v.y) / v.height)),
      !(T < 0 || T > 1 || D < 0 || D > 1) &&
        ((h &&
          h.w > 0.02 &&
          h.h > 0.02 &&
          ((T = (T - h.x) / h.w),
          (D = (D - h.y) / h.h),
          T < 0 || T > 1 || D < 0 || D > 1)) ||
          $.push({
            ...g,
            t: b,
            x: Number(T.toFixed(4)),
            y: Number(D.toFixed(4)),
            inBounds: !0,
          })));
  }
  return $.sort((g, F) => g.t - F.t);
}
function pc() {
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
function Xf(u, a = 1920, d = 1080) {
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
function Yf(u) {
  const {
    ctx: a,
    canvasW: d,
    canvasH: S,
    videoEl: v,
    webcamEl: h,
    isDemoMode: L,
    timeSec: $,
    config: g,
    springState: F,
    mouseEvents: b,
    areaCrop: T,
  } = u;
  (a.save(), a.clearRect(0, 0, d, S));
  const D = bs.find((ve) => ve.id === g.wallpaperId) || bs[0];
  if (g.wallpaperId === "custom-solid")
    ((a.fillStyle = g.customColor || "#1e1b4b"), a.fillRect(0, 0, d, S));
  else {
    const ve = (D.angle * Math.PI) / 180,
      et = d / 2,
      Ye = S / 2,
      Ae = Math.hypot(d, S) / 2,
      Ve = a.createLinearGradient(
        et - Math.cos(ve) * Ae,
        Ye - Math.sin(ve) * Ae,
        et + Math.cos(ve) * Ae,
        Ye + Math.sin(ve) * Ae,
      );
    (Ve.addColorStop(0, D.stops[0]),
      Ve.addColorStop(0.52, D.stops[1]),
      Ve.addColorStop(1, D.stops[2]),
      (a.fillStyle = Ve),
      a.fillRect(0, 0, d, S));
    const ht = a.createRadialGradient(
      d * 0.25,
      S * 0.2,
      10,
      d * 0.5,
      S * 0.5,
      d * 0.75,
    );
    (ht.addColorStop(0, "rgba(255, 255, 255, 0.10)"),
      ht.addColorStop(1, "rgba(0, 0, 0, 0.18)"),
      (a.fillStyle = ht),
      a.fillRect(0, 0, d, S));
  }
  const W = !L && v && v.videoWidth > 0 ? v.videoWidth : 1920,
    ae = !L && v && v.videoHeight > 0 ? v.videoHeight : 1080,
    A = T ? Math.max(64, W * T.w) : W,
    H = T ? Math.max(64, ae * T.h) : ae,
    Z = Math.min(d, S) / 1080,
    ne = g.padding * Z,
    xe = Math.max(100, d - ne * 2),
    q = Math.max(100, S - ne * 2),
    oe = g.macosHeader ? Math.round(36 * Z) : 0,
    Oe = A / Math.max(1, H),
    be = Math.max(60, q - oe),
    re = xe / be;
  let Re = xe,
    de = be;
  Oe > re ? (de = xe / Oe) : (Re = be * Oe);
  const pe = Re,
    Te = de + oe,
    me = (d - pe) / 2,
    De = (S - Te) / 2,
    Je = g.borderRadius * Z,
    R = Math.max(1, F.scale),
    ee = Math.max(0, Math.min(1, F.focusX)),
    z = Math.max(0, Math.min(1, F.focusY));
  a.save();
  const V = me + ee * pe,
    _ = De + z * Te,
    c = d / 2,
    y = S / 2,
    Q = Math.min(1, Math.max(0, (R - 1) / 0.85)),
    te = c + (c - V) * (R - 1) * Q,
    ue = y + (y - _) * (R - 1) * Q;
  if (
    (a.translate(te, ue),
    a.scale(R, R),
    a.translate(-c, -y),
    g.motionBlur &&
      Math.abs(F.scaleVel) > 0.35 &&
      (a.shadowColor = "rgba(99, 102, 241, 0.18)"),
    g.shadowIntensity > 0 && g.padding > 0)
  ) {
    a.save();
    const ve = (g.shadowIntensity / 100) * 0.68;
    ((a.shadowColor = `rgba(0, 0, 0, ${ve.toFixed(2)})`),
      (a.shadowBlur = (g.shadowIntensity * 0.9 + 18) * Z),
      (a.shadowOffsetX = 0),
      (a.shadowOffsetY = (g.shadowIntensity * 0.28 + 10) * Z),
      (a.fillStyle = "#090a0f"),
      a.beginPath(),
      a.roundRect(me, De, pe, Te, Je),
      a.fill(),
      a.restore());
  }
  if (
    (a.save(),
    a.beginPath(),
    a.roundRect(me, De, pe, Te, Je),
    a.clip(),
    g.macosHeader)
  ) {
    ((a.fillStyle = "#181a20"), a.fillRect(me, De, pe, oe));
    const ve = De + oe / 2,
      et = Math.max(4, 6.2 * Z);
    (["#ff5f56", "#ffbd2e", "#27c93f"].forEach((Ae, Ve) => {
      ((a.fillStyle = Ae),
        a.beginPath(),
        a.arc(me + (20 + Ve * 20) * Z, ve, et, 0, Math.PI * 2),
        a.fill());
    }),
      (a.strokeStyle = "rgba(255, 255, 255, 0.07)"),
      (a.lineWidth = 1),
      a.beginPath(),
      a.moveTo(me, De + oe),
      a.lineTo(me + pe, De + oe),
      a.stroke());
  }
  const he = De + oe;
  if (!L && v && v.readyState >= 2)
    if (T) {
      const ve = T.x * W,
        et = T.y * ae,
        Ye = T.w * W,
        Ae = T.h * ae;
      a.drawImage(v, ve, et, Ye, Ae, me, he, Re, de);
    } else a.drawImage(v, me, he, Re, de);
  else (a.save(), a.translate(me, he), Vf(a, Re, de, $), a.restore());
  const Ee = Ps(b, $),
    _e = me + (g.smoothCursorMove ? F.cursorX : Ee.x) * Re,
    $e = he + (g.smoothCursorMove ? F.cursorY : Ee.y) * de;
  if (g.showClickRipple && Ee.recentClickAgeMs !== null) {
    const ve = Math.min(1, Ee.recentClickAgeMs / 520),
      et = (10 + ve * 44) * Z,
      Ye = (1 - ve) * 0.78,
      Ae = me + Ee.clickX * Re,
      Ve = he + Ee.clickY * de;
    (a.save(),
      (a.strokeStyle = `rgba(99, 102, 241, ${Ye.toFixed(3)})`),
      (a.lineWidth = 3.2 * Z),
      a.beginPath(),
      a.arc(Ae, Ve, et, 0, Math.PI * 2),
      a.stroke(),
      (a.fillStyle = `rgba(129, 140, 248, ${(Ye * 0.28).toFixed(3)})`),
      a.beginPath(),
      a.arc(Ae, Ve, et * 0.55, 0, Math.PI * 2),
      a.fill(),
      a.restore());
  }
  if (g.cursorScale > 0 && b.length > 0) {
    const ve = Ee.isPressed ? 0.84 : 1,
      et = g.cursorScale * ve * Z * 1.35;
    (a.save(),
      a.translate(_e, $e),
      a.scale(et, et),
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
      (a.lineWidth = Math.max(1, 1.5 * Z)),
      a.beginPath(),
      a.roundRect(me, De, pe, Te, Je),
      a.stroke(),
      a.restore()),
    a.restore(),
    g.webcamEnabled && h && h.readyState >= 2)
  ) {
    const ve = g.webcamSize * Z,
      et = g.webcamShrinkOnZoom ? F.webcamScale : 1,
      Ye = ve * (g.webcamShape === "rounded" ? 1.28 : 1) * et,
      Ae = ve * et,
      Ve = Math.max(28 * Z, ne * 0.55);
    let ht = d - Ye - Ve,
      wt = S - Ae - Ve;
    if (
      (g.webcamCorner === "bottom-left"
        ? ((ht = Ve), (wt = S - Ae - Ve))
        : g.webcamCorner === "top-right"
          ? ((ht = d - Ye - Ve), (wt = Ve))
          : g.webcamCorner === "top-left" && ((ht = Ve), (wt = Ve)),
      a.save(),
      (a.shadowColor = "rgba(0, 0, 0, 0.55)"),
      (a.shadowBlur = 24 * Z),
      (a.shadowOffsetY = 8 * Z),
      a.beginPath(),
      g.webcamShape === "circle")
    )
      a.arc(ht + Ye / 2, wt + Ae / 2, Ae / 2, 0, Math.PI * 2);
    else {
      const pn = g.webcamShape === "rounded" ? 24 * Z : 10 * Z;
      a.roundRect(ht, wt, Ye, Ae, pn);
    }
    ((a.fillStyle = "#000"), a.fill(), a.clip());
    const Pe = h.videoWidth || 640,
      Ht = h.videoHeight || 480,
      ge = Pe / Ht,
      vt = Ye / Ae;
    let kt = 0,
      Jt = 0,
      dn = Pe,
      fn = Ht;
    if (
      (ge > vt
        ? ((dn = Ht * vt), (kt = (Pe - dn) / 2))
        : ((fn = Pe / vt), (Jt = (Ht - fn) / 2)),
      a.translate(ht + Ye, wt),
      a.scale(-1, 1),
      a.drawImage(h, kt, Jt, dn, fn, 0, 0, Ye, Ae),
      a.restore(),
      a.save(),
      (a.strokeStyle = "rgba(255, 255, 255, 0.35)"),
      (a.lineWidth = 2.2 * Z),
      a.beginPath(),
      g.webcamShape === "circle")
    )
      a.arc(ht + Ye / 2, wt + Ae / 2, Ae / 2, 0, Math.PI * 2);
    else {
      const pn = g.webcamShape === "rounded" ? 24 * Z : 10 * Z;
      a.roundRect(ht, wt, Ye, Ae, pn);
    }
    (a.stroke(), a.restore());
  }
  return (
    a.restore(),
    {
      canvasW: d,
      canvasH: S,
      frameX: me,
      frameY: De + oe,
      frameW: Re,
      frameH: de,
      scale: R,
      focusX: ee,
      focusY: z,
    }
  );
}
const Qf = ({
    duration: u,
    currentTime: a,
    trimStart: d,
    trimEnd: S,
    isPlaying: v,
    clipSegments: h,
    selectedClipId: L,
    zoomSegments: $,
    selectedSegmentId: g,
    mouseEvents: F,
    onSeek: b,
    onTogglePlay: T,
    onTrimChange: D,
    onSelectClip: W,
    onSplitClipAtPlayhead: ae,
    onUpdateClip: A,
    onDeleteOrRestoreClip: H,
    onResetClips: Z,
    onSelectSegment: ne,
    onAddSegment: xe,
    onUpdateSegment: q,
    onDeleteSegment: oe,
    onRegenerateAutoZoom: Oe,
  }) => {
    const be = C.useRef(null),
      [re, Re] = C.useState(null),
      de = Math.max(0.5, u),
      pe = $.find((R) => R.id === g) || null,
      Te = h.find((R) => R.id === L) || null,
      me = C.useMemo(() => F.filter((R) => R.type === "down"), [F]),
      De = C.useCallback(
        (R) => {
          if (!be.current) return 0;
          const ee = be.current.getBoundingClientRect(),
            z = Math.max(0, Math.min(1, (R - ee.left) / Math.max(1, ee.width)));
          return Number((z * de).toFixed(2));
        },
        [de],
      );
    C.useEffect(() => {
      if (!re) return;
      const R = (z) => {
          if (!be.current) return;
          const V = be.current.getBoundingClientRect(),
            _ = ((z.clientX - re.initialX) / Math.max(1, V.width)) * de;
          if (re.type === "playhead") b(De(z.clientX));
          else if (re.type === "trim-left") {
            const c = Math.max(0, Math.min(S - 0.5, re.initialStart + _));
            D(Number(c.toFixed(2)), S);
          } else if (re.type === "trim-right") {
            const c = Math.min(de, Math.max(d + 0.5, re.initialEnd + _));
            D(d, Number(c.toFixed(2)));
          } else if (re.segId) {
            const c = re.initialEnd - re.initialStart;
            if (re.type === "seg-move") {
              const y = Math.max(0, Math.min(de - c, re.initialStart + _));
              q(re.segId, {
                startTime: Number(y.toFixed(2)),
                endTime: Number((y + c).toFixed(2)),
              });
            } else if (re.type === "seg-left") {
              const y = Math.max(
                0,
                Math.min(re.initialEnd - 0.4, re.initialStart + _),
              );
              q(re.segId, { startTime: Number(y.toFixed(2)) });
            } else if (re.type === "seg-right") {
              const y = Math.min(
                de,
                Math.max(re.initialStart + 0.4, re.initialEnd + _),
              );
              q(re.segId, { endTime: Number(y.toFixed(2)) });
            }
          }
        },
        ee = () => Re(null);
      return (
        window.addEventListener("mousemove", R),
        window.addEventListener("mouseup", ee),
        () => {
          (window.removeEventListener("mousemove", R),
            window.removeEventListener("mouseup", ee));
        }
      );
    }, [re, de, d, S, De, b, D, q]);
    const Je = (R) => {
      const ee = Math.floor(R / 60),
        z = (R % 60).toFixed(1).padStart(4, "0");
      return `${ee}:${z}`;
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
                  onClick: T,
                  className:
                    "flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition shadow",
                  title: v ? "暂停 (Space)" : "播放 (Space)",
                  children: v
                    ? s.jsx(Pf, { className: "w-4 h-4" })
                    : s.jsx(zf, { className: "w-4 h-4 ml-0.5" }),
                }),
                s.jsx("button", {
                  onClick: () => b(d),
                  className:
                    "flex items-center justify-center w-8 h-8 rounded-lg bg-[#1c2029] hover:bg-[#252a36] text-zinc-300 transition",
                  title: "回到起点",
                  children: s.jsx(If, { className: "w-3.5 h-3.5" }),
                }),
                s.jsxs("div", {
                  className:
                    "text-xs font-mono bg-[#181b23] border border-[#262b38] px-2.5 py-1 rounded-md text-zinc-300",
                  children: [
                    s.jsx("span", {
                      className: "text-indigo-400 font-semibold",
                      children: Je(a),
                    }),
                    s.jsx("span", {
                      className: "text-zinc-500 mx-1",
                      children: "/",
                    }),
                    s.jsx("span", { children: Je(de) }),
                  ],
                }),
                s.jsxs("button", {
                  onClick: ae,
                  className:
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-semibold text-amber-300 transition",
                  title: "在当前播放帧位置一刀切分视频轨道 (快捷键 S)",
                  children: [
                    s.jsx(sc, { className: "w-3.5 h-3.5 text-amber-400" }),
                    "在此帧切分 (Split · S)",
                  ],
                }),
                h.length > 1 &&
                  s.jsxs("button", {
                    onClick: Z,
                    className:
                      "flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#191c24] hover:bg-[#222733] border border-[#2a3040] text-[11px] text-zinc-400 hover:text-zinc-200 transition",
                    title: "合并还原所有切分片段",
                    children: [s.jsx(Of, { className: "w-3 h-3" }), "还原切分"],
                  }),
              ],
            }),
            Te
              ? s.jsxs("div", {
                  className:
                    "flex items-center gap-3 bg-[#172026] border border-emerald-500/40 px-3 py-1 rounded-lg text-xs",
                  children: [
                    s.jsxs("span", {
                      className:
                        "text-emerald-300 font-medium flex items-center gap-1",
                      children: [
                        s.jsx(wc, { className: "w-3.5 h-3.5" }),
                        "片段 (",
                        Te.startTime.toFixed(1),
                        "s -",
                        " ",
                        Te.endTime.toFixed(1),
                        "s)",
                      ],
                    }),
                    s.jsx("div", {
                      className:
                        "flex items-center gap-1 bg-[#10161b] p-0.5 rounded border border-emerald-500/25",
                      children: [0.5, 1, 1.5, 2, 3, 4].map((R) =>
                        s.jsxs(
                          "button",
                          {
                            onClick: () => A(Te.id, { speed: R }),
                            className: `px-1.5 py-0.5 rounded text-[11px] font-mono transition ${Te.speed === R ? "bg-emerald-600 text-white font-semibold" : "text-zinc-400 hover:text-zinc-200"}`,
                            children: [R, "x"],
                          },
                          R,
                        ),
                      ),
                    }),
                    s.jsxs("button", {
                      onClick: () => H(Te.id),
                      className: `px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 transition ${Te.deleted ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30"}`,
                      title: "删除该切分片段后，播放与导出会自动跳过这段时间",
                      children: [
                        s.jsx(ac, { className: "w-3 h-3" }),
                        Te.deleted ? "恢复此片段" : "跳过/删除此片段",
                      ],
                    }),
                  ],
                })
              : pe
                ? s.jsxs("div", {
                    className:
                      "flex items-center gap-3 bg-[#191d26] border border-indigo-500/40 px-3 py-1 rounded-lg text-xs",
                    children: [
                      s.jsxs("span", {
                        className:
                          "text-indigo-300 font-medium flex items-center gap-1",
                        children: [
                          s.jsx(uc, { className: "w-3.5 h-3.5" }),
                          "缩放 (",
                          pe.startTime.toFixed(1),
                          "s -",
                          " ",
                          pe.endTime.toFixed(1),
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
                            value: pe.scale,
                            onChange: (R) =>
                              q(pe.id, { scale: parseFloat(R.target.value) }),
                            className: "w-20 accent-indigo-500 cursor-pointer",
                          }),
                          s.jsxs("span", {
                            className: "font-mono text-indigo-300 w-9",
                            children: [pe.scale.toFixed(1), "x"],
                          }),
                        ],
                      }),
                      s.jsxs("div", {
                        className:
                          "flex items-center gap-1 bg-[#12151c] p-0.5 rounded border border-[#272c3a]",
                        children: [
                          s.jsx("button", {
                            onClick: () => q(pe.id, { mode: "follow-cursor" }),
                            className: `px-2 py-0.5 rounded text-[11px] transition ${pe.mode === "follow-cursor" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                            children: "跟随光标",
                          }),
                          s.jsxs("button", {
                            onClick: () => q(pe.id, { mode: "manual" }),
                            className: `px-2 py-0.5 rounded text-[11px] transition flex items-center gap-1 ${pe.mode === "manual" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`,
                            title: "点击上方预览画面可直接指定固定缩放焦点",
                            children: [
                              s.jsx(xc, { className: "w-3 h-3" }),
                              "固定焦点",
                            ],
                          }),
                        ],
                      }),
                      s.jsx("button", {
                        onClick: () => oe(pe.id),
                        className:
                          "text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-500/10 transition",
                        title: "删除此缩放块 (Delete)",
                        children: s.jsx(ac, { className: "w-3.5 h-3.5" }),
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
                  onClick: xe,
                  className:
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1e222d] hover:bg-[#272c3a] border border-[#2e3446] text-xs font-medium text-zinc-200 transition",
                  children: [
                    s.jsx(Rf, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "添加缩放",
                  ],
                }),
                s.jsxs("button", {
                  onClick: Oe,
                  className:
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-xs font-medium text-indigo-300 transition",
                  title: "根据录制的鼠标点击事件重新自动生成平滑缩放块",
                  children: [
                    s.jsx(_s, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "智能缩放",
                  ],
                }),
              ],
            }),
          ],
        }),
        s.jsxs("div", {
          ref: be,
          onMouseDown: (R) => {
            R.target.dataset.stopTrack ||
              (b(De(R.clientX)),
              Re({
                type: "playhead",
                initialX: R.clientX,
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
              children: Array.from({ length: 11 }).map((R, ee) => {
                const z = ee * 10,
                  V = ((de * ee) / 10).toFixed(1);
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
                      s.jsxs("span", { className: "ml-1", children: [V, "s"] }),
                    ],
                  },
                  ee,
                );
              }),
            }),
            s.jsxs("div", {
              className:
                "relative h-12 my-1 mx-0 flex items-center bg-[#10131b]",
              children: [
                h.map((R, ee) => {
                  const z = (R.startTime / de) * 100,
                    V = Math.max(0.8, ((R.endTime - R.startTime) / de) * 100),
                    _ = R.id === L;
                  return s.jsxs(
                    "div",
                    {
                      "data-stop-track": "true",
                      onClick: (c) => {
                        (c.stopPropagation(), ne(null), W(R.id));
                      },
                      style: { left: `${z}%`, width: `${V}%` },
                      className: `absolute top-1 bottom-1 rounded-md border transition flex items-center justify-between px-2.5 overflow-hidden ${R.deleted ? "bg-rose-950/30 border-rose-500/30 opacity-45 line-through" : _ ? "bg-emerald-500/30 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.28)] z-10" : "bg-emerald-500/18 border-emerald-500/40 hover:bg-emerald-500/25"}`,
                      children: [
                        s.jsxs("div", {
                          className:
                            "flex items-center gap-1.5 text-xs font-medium text-emerald-200 truncate pointer-events-none",
                          children: [
                            s.jsx(sc, {
                              className: "w-3 h-3 text-emerald-400 shrink-0",
                            }),
                            s.jsxs("span", {
                              className: "truncate",
                              children: [
                                "片段 #",
                                ee + 1,
                                " (",
                                R.startTime.toFixed(1),
                                "s-",
                                R.endTime.toFixed(1),
                                "s)",
                              ],
                            }),
                          ],
                        }),
                        s.jsx("div", {
                          className:
                            "flex items-center gap-1.5 shrink-0 pointer-events-none",
                          children: R.deleted
                            ? s.jsx("span", {
                                className:
                                  "px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 text-[10px] font-semibold",
                                children: "已跳过",
                              })
                            : s.jsxs("span", {
                                className: `px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${R.speed !== 1 ? "bg-amber-400 text-black" : "bg-black/40 text-emerald-300 border border-emerald-500/30"}`,
                                children: [R.speed, "x 倍速"],
                              }),
                        }),
                      ],
                    },
                    R.id,
                  );
                }),
                me.map((R, ee) => {
                  const z = Math.max(0, Math.min(100, (R.t / 1e3 / de) * 100));
                  return s.jsx(
                    "div",
                    {
                      style: { left: `${z}%` },
                      title: `鼠标点击 @ ${(R.t / 1e3).toFixed(2)}s`,
                      className:
                        "absolute top-1.5 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24] pointer-events-none z-20",
                    },
                    ee,
                  );
                }),
                s.jsx("div", {
                  "data-stop-track": "true",
                  onMouseDown: (R) => {
                    (R.stopPropagation(),
                      Re({
                        type: "trim-left",
                        initialX: R.clientX,
                        initialStart: d,
                        initialEnd: S,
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
                  onMouseDown: (R) => {
                    (R.stopPropagation(),
                      Re({
                        type: "trim-right",
                        initialX: R.clientX,
                        initialStart: d,
                        initialEnd: S,
                      }));
                  },
                  style: { left: `calc(${(S / de) * 100}% - 8px)` },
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
                $.map((R) => {
                  const ee = (R.startTime / de) * 100,
                    z = Math.max(1.5, ((R.endTime - R.startTime) / de) * 100),
                    V = R.id === g;
                  return s.jsxs(
                    "div",
                    {
                      "data-stop-track": "true",
                      onMouseDown: (_) => {
                        (_.stopPropagation(),
                          W(null),
                          ne(R.id),
                          Re({
                            type: "seg-move",
                            segId: R.id,
                            initialX: _.clientX,
                            initialStart: R.startTime,
                            initialEnd: R.endTime,
                          }));
                      },
                      style: { left: `${ee}%`, width: `${z}%` },
                      className: `absolute top-1.5 bottom-1.5 rounded-lg border transition flex items-center justify-between px-2 cursor-grab active:cursor-grabbing ${V ? "bg-indigo-600/45 border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.35)] z-10" : "bg-indigo-500/25 border-indigo-500/50 hover:bg-indigo-500/35"}`,
                      children: [
                        s.jsx("div", {
                          "data-stop-track": "true",
                          onMouseDown: (_) => {
                            (_.stopPropagation(),
                              W(null),
                              ne(R.id),
                              Re({
                                type: "seg-left",
                                segId: R.id,
                                initialX: _.clientX,
                                initialStart: R.startTime,
                                initialEnd: R.endTime,
                              }));
                          },
                          className:
                            "absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-indigo-300/50 rounded-l-lg",
                        }),
                        s.jsxs("div", {
                          className:
                            "flex items-center gap-1.5 overflow-hidden pointer-events-none",
                          children: [
                            s.jsx(uc, {
                              className: "w-3.5 h-3.5 text-indigo-300 shrink-0",
                            }),
                            s.jsxs("span", {
                              className:
                                "text-[11px] font-semibold text-indigo-100 truncate",
                              children: [
                                R.scale.toFixed(1),
                                "x ·",
                                " ",
                                R.mode === "follow-cursor"
                                  ? "跟随鼠标"
                                  : "固定焦点",
                              ],
                            }),
                          ],
                        }),
                        s.jsx("div", {
                          "data-stop-track": "true",
                          onMouseDown: (_) => {
                            (_.stopPropagation(),
                              W(null),
                              ne(R.id),
                              Re({
                                type: "seg-right",
                                segId: R.id,
                                initialX: _.clientX,
                                initialStart: R.startTime,
                                initialEnd: R.endTime,
                              }));
                          },
                          className:
                            "absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-indigo-300/50 rounded-r-lg",
                        }),
                      ],
                    },
                    R.id,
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
  Kf = ({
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
                    s.jsx(Tf, { className: "w-3.5 h-3.5 text-indigo-400" }),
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
              children: bs.map((v) => {
                const h = u.wallpaperId === v.id,
                  L =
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
                    style: L,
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
                s.jsx(jf, { className: "w-3.5 h-3.5 text-indigo-400" }),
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
                s.jsx(_s, { className: "w-3.5 h-3.5 text-indigo-400" }),
                "弹簧物理推镜 (Spring Physics)",
              ],
            }),
            s.jsx("div", {
              className: "grid grid-cols-2 gap-1.5",
              children: Object.keys(Ts).map((v) =>
                s.jsx(
                  "button",
                  {
                    onClick: () => d({ springPreset: v }),
                    className: `px-2.5 py-1.5 rounded-lg border text-xs font-medium transition text-left ${u.springPreset === v ? "bg-indigo-600/25 border-indigo-500 text-indigo-200" : "bg-[#181b23] border-[#242936] text-zinc-400 hover:text-zinc-200"}`,
                    children: Ts[v].label,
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
                s.jsx(Ef, { className: "w-3.5 h-3.5 text-indigo-400" }),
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
                    s.jsx(gc, { className: "w-3.5 h-3.5 text-indigo-400" }),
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
                s.jsx(wc, { className: "w-3.5 h-3.5 text-indigo-400" }),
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
  Gf = ({
    isOpen: u,
    sources: a,
    loading: d,
    error: S,
    micEnabled: v,
    webcamEnabled: h,
    onRefresh: L,
    onToggleMic: $,
    onToggleWebcam: g,
    onSelectSourceAndRecord: F,
    onBrowserFallbackRecord: b,
    onClose: T,
  }) => {
    const [D, W] = C.useState("screen");
    if (!u) return null;
    const ae = a.filter((A) => (D === "screen" ? A.isScreen : !A.isScreen));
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
                      s.jsx(kf, {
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
                onClick: T,
                className:
                  "p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-[#1f2430] transition",
                children: s.jsx(Is, { className: "w-4 h-4" }),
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
                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${D === "screen" ? "bg-indigo-600 text-white" : "bg-[#1a1e29] text-zinc-400 hover:text-zinc-200"}`,
                    children: [
                      s.jsx(Sc, { className: "w-3.5 h-3.5" }),
                      "整个屏幕 (",
                      a.filter((A) => A.isScreen).length,
                      ")",
                    ],
                  }),
                  s.jsxs("button", {
                    onClick: () => W("window"),
                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${D === "window" ? "bg-indigo-600 text-white" : "bg-[#1a1e29] text-zinc-400 hover:text-zinc-200"}`,
                    children: [
                      s.jsx(vc, { className: "w-3.5 h-3.5" }),
                      "应用窗口 (",
                      a.filter((A) => !A.isScreen).length,
                      ")",
                    ],
                  }),
                  s.jsx("button", {
                    onClick: L,
                    className:
                      "p-1.5 rounded-lg bg-[#1a1e29] hover:bg-[#232836] text-zinc-300 transition",
                    title: "刷新列表",
                    children: s.jsx(_f, {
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
                      s.jsx(kc, { className: "w-3.5 h-3.5" }),
                      v ? "麦克风已开启" : "麦克风关闭",
                    ],
                  }),
                  s.jsxs("button", {
                    onClick: g,
                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${h ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300" : "bg-[#181b24] border-[#262b38] text-zinc-400"}`,
                    children: [
                      s.jsx(gc, { className: "w-3.5 h-3.5" }),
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
                        s.jsx(Ff, {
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
                      onClick: b,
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
                : ae.length === 0
                  ? s.jsxs("div", {
                      className:
                        "h-52 flex flex-col items-center justify-center gap-3 text-sm text-zinc-400",
                      children: [
                        s.jsxs("span", {
                          children: [
                            "未找到可用的",
                            D === "screen" ? "屏幕" : "窗口",
                            "源",
                          ],
                        }),
                        s.jsx("button", {
                          onClick: b,
                          className:
                            "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition",
                          children: "直接调起系统屏幕选择器开始录制",
                        }),
                      ],
                    })
                  : s.jsx("div", {
                      className: "grid grid-cols-3 gap-4",
                      children: ae.map((A) =>
                        s.jsxs(
                          "button",
                          {
                            onClick: () => F(A),
                            className:
                              "group bg-[#1a1e29] hover:bg-[#222736] border border-[#2a3042] hover:border-indigo-500 rounded-xl p-2.5 text-left transition flex flex-col",
                            children: [
                              s.jsxs("div", {
                                className:
                                  "relative aspect-video bg-black rounded-lg overflow-hidden mb-2.5 border border-white/5",
                                children: [
                                  s.jsx("img", {
                                    src: A.thumbnail,
                                    alt: A.name,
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
                                  A.appIcon &&
                                    s.jsx("img", {
                                      src: A.appIcon,
                                      alt: "",
                                      className: "w-4 h-4 rounded shrink-0",
                                    }),
                                  s.jsx("span", {
                                    className:
                                      "text-xs font-medium text-zinc-200 truncate",
                                    children: A.name,
                                  }),
                                ],
                              }),
                            ],
                          },
                          A.id,
                        ),
                      ),
                    }),
            ],
          }),
        ],
      }),
    });
  },
  Zf = () => {
    var _;
    const [u, a] = C.useState("display"),
      [d, S] = C.useState(!1),
      [v, h] = C.useState(!1),
      [L, $] = C.useState(!1),
      [g, F] = C.useState([]),
      [b, T] = C.useState(""),
      [D, W] = C.useState(null),
      [ae, A] = C.useState(!1),
      [H, Z] = C.useState(!1),
      [ne, xe] = C.useState(!1),
      [q, oe] = C.useState(!1),
      [Oe, be] = C.useState(0),
      [re, Re] = C.useState(0);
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
        const Q = c.find((te) => te.isScreen);
        Q && !b && T(Q.id);
      }
    }, [b]);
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
            y.type === "down" && Re((Q) => Q + 1);
          });
      }, []),
      C.useEffect(() => {
        if (!q) {
          be(0);
          return;
        }
        const c = window.setInterval(() => be((y) => y + 1), 1e3);
        return () => clearInterval(c);
      }, [q]),
      C.useEffect(() => {
        var y;
        const c = !q && (ae || H || ne);
        (y = window.studioAPI) == null || y.setHudExpanded(c);
      }, [q, ae, H, ne]));
    const pe = async (c) => {
        var y, Q, te;
        if ((a(c), A(!1), Z(!1), xe(!1), c === "display")) {
          (W(null),
            await ((y = window.studioAPI) == null ? void 0 : y.clearMask()));
          const ue = g.find((he) => he.isScreen);
          ue && T(ue.id);
        } else
          c === "window"
            ? (W(null),
              await ((Q = window.studioAPI) == null ? void 0 : Q.clearMask()),
              await de(),
              A(!0))
            : c === "area"
              ? await ((te = window.studioAPI) == null
                  ? void 0
                  : te.openAreaSelector(null))
              : c === "device" && Z(!0);
      },
      Te = async () => {
        var te;
        (A(!1), Z(!1), xe(!1), Re(0), oe(!0));
        const c = g.find((ue) => ue.isScreen),
          y =
            u === "window" && b
              ? g.find((ue) => ue.id === b) || c
              : c || g.find((ue) => ue.id === b),
          Q = (y == null ? void 0 : y.id) || b;
        await ((te = window.studioAPI) == null
          ? void 0
          : te.hudStartRecord({
              mode: u,
              sourceId: Q,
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
              areaCrop: u === "area" || u === "device" ? D : null,
              cameraEnabled: d,
              micEnabled: v,
              systemAudioEnabled: L,
            }));
      },
      me = async () => {
        var c, y;
        (oe(!1),
          await ((c = window.studioAPI) == null ? void 0 : c.clearMask()),
          await ((y = window.studioAPI) == null ? void 0 : y.hudStopRecord()));
      },
      De = g.filter((c) => !c.isScreen),
      Je =
        ((_ = De.find((c) => c.id === b)) == null ? void 0 : _.name) ||
        "选择窗口",
      R = (c) => {
        const y = Math.floor(c / 60)
            .toString()
            .padStart(2, "0"),
          Q = (c % 60).toString().padStart(2, "0");
        return `${y}:${Q}`;
      },
      ee = C.useRef({ active: !1, moved: !1, lastScreenX: 0, lastScreenY: 0 });
    C.useEffect(() => {
      const c = (Q) => {
          var he;
          if (!ee.current.active) return;
          const te = Q.screenX - ee.current.lastScreenX,
            ue = Q.screenY - ee.current.lastScreenY;
          (Math.abs(te) > 1 || Math.abs(ue) > 1) &&
            ((ee.current.moved = !0),
            (ee.current.lastScreenX = Q.screenX),
            (ee.current.lastScreenY = Q.screenY),
            (he = window.studioAPI) == null || he.moveHud(te, ue));
        },
        y = () => {
          ee.current.active = !1;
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
          (ee.current = {
            active: !0,
            moved: !1,
            lastScreenX: c.screenX,
            lastScreenY: c.screenY,
          });
      },
      V = (c) => {
        ee.current.moved &&
          (c.stopPropagation(), c.preventDefault(), (ee.current.moved = !1));
      };
    return q
      ? s.jsx("div", {
          className:
            "w-screen h-screen flex items-end justify-center select-none bg-transparent overflow-hidden",
          children: s.jsxs("div", {
            onMouseDown: z,
            onClickCapture: V,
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
                      D ? ` · ${D.pxW}×${D.pxH}` : "",
                      ")",
                    ],
                  }),
                  s.jsx("span", {
                    className:
                      "text-xs font-mono bg-black/40 px-2.5 py-1 rounded-lg text-rose-300 border border-white/10",
                    children: R(Oe),
                  }),
                  s.jsxs("span", {
                    className:
                      "text-xs text-zinc-300 flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg",
                    children: [
                      s.jsx(Mf, { className: "w-3.5 h-3.5 text-amber-400" }),
                      "已捕获 ",
                      re,
                      " 次点击自动缩放",
                    ],
                  }),
                ],
              }),
              s.jsx("div", {
                className: "flex items-center gap-2.5 app-no-drag",
                children: s.jsxs("button", {
                  onClick: me,
                  className:
                    "h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-2 transition",
                  children: [
                    s.jsx(Nc, { className: "w-3.5 h-3.5 fill-white" }),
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
            ae &&
              s.jsx("div", {
                className:
                  "mb-2 w-[520px] max-h-44 overflow-y-auto bg-[#2b2b2e]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-3 grid grid-cols-3 gap-2.5 app-no-drag",
                children:
                  De.length === 0
                    ? s.jsx("div", {
                        className:
                          "col-span-3 text-center py-6 text-xs text-zinc-300",
                        children:
                          "未检测到独立窗口，请先打开目标应用或使用 Display / Area 模式",
                      })
                    : De.map((c) =>
                        s.jsxs(
                          "button",
                          {
                            onClick: () => {
                              (T(c.id), A(!1));
                            },
                            className: `p-2 rounded-xl border text-left transition flex flex-col gap-1.5 ${b === c.id ? "bg-white/15 border-white/50" : "bg-black/25 border-white/10 hover:border-white/30"}`,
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
            H &&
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
                          (Z(!1),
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
                          s.jsx(yc, { className: "w-3.5 h-3.5" }),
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
              onClickCapture: V,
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
                  children: s.jsx(Is, { className: "w-4 h-4 stroke-[2.8]" }),
                }),
                s.jsx("div", { className: "h-8 w-px bg-white/15 shrink-0" }),
                s.jsxs("div", {
                  className: "flex items-center gap-1 app-no-drag shrink-0",
                  children: [
                    s.jsxs("button", {
                      onClick: () => pe("display"),
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "display" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(Sc, { className: "w-4 h-4 stroke-[2]" }),
                        s.jsx("span", {
                          className: "text-[11px] font-medium leading-none",
                          children: "Display",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => pe("window"),
                      title: u === "window" ? Je : "选择单个应用窗口录制",
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "window" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(vc, { className: "w-4 h-4 stroke-[2]" }),
                        s.jsx("span", {
                          className: "text-[11px] font-medium leading-none",
                          children: "Window",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => pe("area"),
                      title: D
                        ? `已框选区域: ${D.pxW}×${D.pxH}`
                        : "在桌面上拖拽框选自定义区域录制",
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "area" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(Lf, { className: "w-4 h-4 stroke-[2]" }),
                        s.jsx("span", {
                          className: "text-[11px] font-medium leading-none",
                          children: "Area",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => pe("device"),
                      className: `w-14 h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition ${u === "device" ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`,
                      children: [
                        s.jsx(Af, { className: "w-4 h-4 stroke-[2]" }),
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
                          ? s.jsx(jc, {
                              className: "w-4 h-4 text-emerald-400 shrink-0",
                            })
                          : s.jsx(Uf, {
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
                          ? s.jsx(kc, {
                              className: "w-4 h-4 text-emerald-400 shrink-0",
                            })
                          : s.jsx(Cf, {
                              className: "w-4 h-4 text-zinc-400 shrink-0",
                            }),
                        s.jsx("span", {
                          children: v ? "Mic On" : "No microphone",
                        }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: () => $((c) => !c),
                      className: `px-2.5 py-2 rounded-xl flex items-center gap-1.5 text-xs font-medium transition ${L ? "bg-white/18 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-zinc-100"}`,
                      children: [
                        L
                          ? s.jsx(Hf, {
                              className: "w-4 h-4 text-emerald-400 shrink-0",
                            })
                          : s.jsx(Wf, {
                              className: "w-4 h-4 text-zinc-400 shrink-0",
                            }),
                        s.jsx("span", {
                          children: L ? "Audio On" : "No system audio",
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
                      onClick: () => xe((c) => !c),
                      className:
                        "p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/10 flex items-center gap-0.5 transition shrink-0",
                      title: "录制设置",
                      children: [
                        s.jsx(Df, { className: "w-4 h-4 shrink-0" }),
                        s.jsx(xf, { className: "w-3 h-3 shrink-0" }),
                      ],
                    }),
                    s.jsxs("button", {
                      onClick: Te,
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
  qf = () => {
    const u = C.useMemo(() => {
        const g = window.location.hash || "",
          F = g.indexOf("?"),
          b = window.innerWidth || 1470,
          T = window.innerHeight || 956;
        if (F !== -1) {
          const ae = new URLSearchParams(g.slice(F + 1)),
            A = Number(ae.get("w")) || 800,
            H = Number(ae.get("h")) || 600;
          return {
            x: Math.round((b - A) / 2),
            y: Math.round((T - H) / 2),
            w: A,
            h: H,
          };
        }
        const D = Math.round(b * 0.56),
          W = Math.round(T * 0.58);
        return {
          x: Math.round((b - D) / 2),
          y: Math.round((T - W) / 2),
          w: D,
          h: W,
        };
      }, []),
      [a, d] = C.useState(u),
      [S, v] = C.useState(null),
      h = C.useRef({ mouseX: 0, mouseY: 0, x: 0, y: 0, w: 0, h: 0 });
    C.useEffect(() => {
      ((document.body.style.background = "transparent"),
        (document.documentElement.style.background = "transparent"));
      const g = (F) => {
        var b;
        F.key === "Escape"
          ? (b = window.studioAPI) == null || b.confirmArea(null)
          : F.key === "Enter" && L();
      };
      return (
        window.addEventListener("keydown", g),
        () => window.removeEventListener("keydown", g)
      );
    });
    const L = () => {
        var T;
        const g = Math.max(1, window.innerWidth),
          F = Math.max(1, window.innerHeight),
          b = {
            x: Number((a.x / g).toFixed(4)),
            y: Number((a.y / F).toFixed(4)),
            w: Number((a.w / g).toFixed(4)),
            h: Number((a.h / F).toFixed(4)),
            pxW: Math.round(a.w),
            pxH: Math.round(a.h),
          };
        (T = window.studioAPI) == null || T.confirmArea(b);
      },
      $ = () => {
        var g;
        (g = window.studioAPI) == null || g.confirmArea(null);
      };
    return (
      C.useEffect(() => {
        if (!S) return;
        const g = (b) => {
            const T = b.clientX - h.current.mouseX,
              D = b.clientY - h.current.mouseY,
              W = window.innerWidth,
              ae = window.innerHeight;
            if (S === "draw") {
              const A = Math.min(h.current.mouseX, b.clientX),
                H = Math.min(h.current.mouseY, b.clientY),
                Z = Math.max(120, Math.abs(b.clientX - h.current.mouseX)),
                ne = Math.max(90, Math.abs(b.clientY - h.current.mouseY));
              d({ x: A, y: H, w: Z, h: ne });
            } else if (S === "move") {
              const A = Math.max(0, Math.min(W - h.current.w, h.current.x + T)),
                H = Math.max(0, Math.min(ae - h.current.h, h.current.y + D));
              d((Z) => ({ ...Z, x: A, y: H }));
            } else if (S === "se") {
              const A = Math.max(
                  140,
                  Math.min(W - h.current.x, h.current.w + T),
                ),
                H = Math.max(100, Math.min(ae - h.current.y, h.current.h + D));
              d((Z) => ({ ...Z, w: A, h: H }));
            } else if (S === "nw") {
              const A = Math.max(
                  0,
                  Math.min(h.current.x + h.current.w - 140, h.current.x + T),
                ),
                H = Math.max(
                  0,
                  Math.min(h.current.y + h.current.h - 100, h.current.y + D),
                ),
                Z = h.current.w - (A - h.current.x),
                ne = h.current.h - (H - h.current.y);
              d({ x: A, y: H, w: Z, h: ne });
            } else if (S === "ne") {
              const A = Math.max(
                  0,
                  Math.min(h.current.y + h.current.h - 100, h.current.y + D),
                ),
                H = Math.max(140, Math.min(W - h.current.x, h.current.w + T)),
                Z = h.current.h - (A - h.current.y);
              d((ne) => ({ ...ne, y: A, w: H, h: Z }));
            } else if (S === "sw") {
              const A = Math.max(
                  0,
                  Math.min(h.current.x + h.current.w - 140, h.current.x + T),
                ),
                H = h.current.w - (A - h.current.x),
                Z = Math.max(100, Math.min(ae - h.current.y, h.current.h + D));
              d((ne) => ({ ...ne, x: A, w: H, h: Z }));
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
                      s.jsx(bf, { className: "w-3.5 h-3.5 text-indigo-400" }),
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
                            d((b) => ({
                              ...b,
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
                    onClick: L,
                    className:
                      "px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 shadow transition",
                    children: [
                      s.jsx(yc, { className: "w-3.5 h-3.5" }),
                      "确认区域",
                    ],
                  }),
                  s.jsx("button", {
                    onClick: $,
                    className:
                      "p-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 transition",
                    title: "取消 (Esc)",
                    children: s.jsx(Is, { className: "w-3.5 h-3.5" }),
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
                    onMouseDown: (b) => {
                      (b.stopPropagation(),
                        (h.current = {
                          mouseX: b.clientX,
                          mouseY: b.clientY,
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
  Jf = () => {
    C.useEffect(() => {
      ((document.body.style.background = "transparent"),
        (document.documentElement.style.background = "transparent"));
    }, []);
    const u = C.useMemo(() => {
      const a = window.location.hash || "",
        d = a.indexOf("?"),
        S = d !== -1 ? new URLSearchParams(a.slice(d + 1)) : null,
        v = Number((S == null ? void 0 : S.get("x")) ?? 0.15),
        h = Number((S == null ? void 0 : S.get("y")) ?? 0.15),
        L = Number((S == null ? void 0 : S.get("w")) ?? 0.7),
        $ = Number((S == null ? void 0 : S.get("h")) ?? 0.7);
      return {
        left: `${(v * 100).toFixed(2)}%`,
        top: `${(h * 100).toFixed(2)}%`,
        width: `${(L * 100).toFixed(2)}%`,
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
  ep = {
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
function tp() {
  var S;
  const u = !!((S = window.studioAPI) != null && S.isDesktopApp),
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
    if (a.startsWith("#hud")) return s.jsx(Zf, {});
    if (a.startsWith("#area")) return s.jsx(qf, {});
    if (a.startsWith("#mask")) return s.jsx(Jf, {});
  }
  return s.jsx(np, {});
}
function np() {
  var Jr, el, Hl, tl, nl, rl, ll, Wl;
  const u = C.useMemo(() => cc(), []),
    [a, d] = C.useState(ep),
    [S, v] = C.useState(!0),
    [h, L] = C.useState(null),
    [$, g] = C.useState(null),
    F = C.useRef(null);
  F.current = $;
  const [b, T] = C.useState(u.duration),
    [D, W] = C.useState(0),
    [ae, A] = C.useState(0),
    [H, Z] = C.useState(u.duration),
    [ne, xe] = C.useState(!0),
    [q, oe] = C.useState(() => [
      { id: "clip-initial", startTime: 0, endTime: u.duration, speed: 1 },
    ]),
    [Oe, be] = C.useState(null),
    [re, Re] = C.useState(u.mouseEvents),
    [de, pe] = C.useState(u.zoomSegments),
    [Te, me] = C.useState(
      ((Jr = u.zoomSegments[0]) == null ? void 0 : Jr.id) || null,
    ),
    [De, Je] = C.useState(!1),
    [R, ee] = C.useState([]),
    [z, V] = C.useState(!1),
    [_, c] = C.useState(null),
    [y, Q] = C.useState(!1),
    [te, ue] = C.useState(!1),
    [he, Ee] = C.useState(0),
    [_e, $e] = C.useState(0),
    [ve, et] = C.useState(!1),
    [Ye, Ae] = C.useState(0),
    [Ve, ht] = C.useState({
      hasNativeTracker: !!((el = window.studioAPI) != null && el.isDesktopApp),
      desktopAppInstalled: !!(
        (Hl = window.studioAPI) != null && Hl.isDesktopApp
      ),
    }),
    [wt, Pe] = C.useState(
      "已加载交互演示工程 — 可直接播放体验弹簧缩放，或点击左上角「新录制」捕获真实屏幕与全局鼠标点击",
    ),
    Ht = C.useRef(null),
    ge = C.useRef(null),
    vt = C.useRef(null),
    kt = C.useRef(null),
    Jt = C.useRef(null),
    dn = C.useRef([]),
    fn = C.useRef([]),
    pn = C.useRef(0),
    rr = C.useRef(0),
    Dn = C.useRef(void 0),
    Wt = C.useRef(!1),
    lr = C.useRef(null),
    jn = C.useRef(null),
    mn = C.useRef(null),
    Fn = C.useRef(null),
    en = C.useRef(pc()),
    Yr = C.useRef(null),
    hn = C.useRef(0);
  hn.current = D;
  const tn = C.useRef(0),
    Dt = C.useRef(null),
    An = C.useRef(0),
    On = C.useCallback((N) => {
      d((j) => ({ ...j, ...N }));
    }, []),
    Cn = C.useCallback(async () => {
      if (kt.current) {
        (kt.current.getTracks().forEach((N) => N.stop()),
          (kt.current = null),
          vt.current && (vt.current.srcObject = null),
          On({ webcamEnabled: !1 }));
        return;
      }
      try {
        const N = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: !1,
        });
        ((kt.current = N),
          vt.current && ((vt.current.srcObject = N), await vt.current.play()),
          On({ webcamEnabled: !0 }));
      } catch (N) {
        Pe(
          `摄像头开启失败: ${(N == null ? void 0 : N.message) || "请检查权限"}`,
        );
      }
    }, [On]);
  (C.useEffect(() => {
    var O, le;
    ((O = window.studioAPI) != null && O.isDesktopApp) ||
      fetch("../api/info")
        .then((B) => (B.ok ? B.json() : null))
        .then((B) => {
          B &&
            typeof B == "object" &&
            ht({
              hasNativeTracker: !!B.hasNativeTracker,
              desktopAppInstalled: !!B.desktopAppInstalled,
            });
        })
        .catch(() => {});
    const N =
        (le = window.studioAPI) != null && le.onMouseEvent
          ? window.studioAPI.onMouseEvent((B) => {
              B.type === "down" && $e((Se) => Se + 1);
            })
          : void 0,
      j = () => {
        var B;
        Wt.current &&
          ((B = window.studioAPI) != null && B.stopMouseTracker
            ? window.studioAPI.stopMouseTracker().catch(() => {})
            : fetch("../api/tracker/stop", {
                method: "POST",
                keepalive: !0,
              }).catch(() => {}));
      };
    return (
      window.addEventListener("beforeunload", j),
      () => {
        var B;
        (N == null || N(),
          window.removeEventListener("beforeunload", j),
          j(),
          (B = jn.current) == null || B.abort());
      }
    );
  }, []),
    C.useEffect(() => {
      if (!te) {
        Ee(0);
        return;
      }
      const N = window.setInterval(() => {
        Ee((j) => j + 1);
      }, 1e3);
      return () => clearInterval(N);
    }, [te]));
  const vn = C.useCallback(() => {
      const N = Number(hn.current.toFixed(2)),
        j = q.find((B) => N > B.startTime + 0.25 && N < B.endTime - 0.25);
      if (!j) {
        Pe(
          "请先将红色播放指针移动到片段中间位置（距离边缘大于 0.25 秒）再执行切分",
        );
        return;
      }
      const O = { ...j, endTime: N },
        le = {
          id: `clip-${Date.now()}`,
          startTime: N,
          endTime: j.endTime,
          speed: j.speed,
          deleted: j.deleted,
        };
      (oe((B) =>
        B.flatMap((Se) => (Se.id === j.id ? [O, le] : [Se])).sort(
          (Se, ze) => Se.startTime - ze.startTime,
        ),
      ),
        me(null),
        be(le.id),
        Pe(
          `已在 ${N.toFixed(2)}s 处切分视频！现在可在下方工具栏为切出的片段单独设置 0.5x~4x 倍速或跳过该段`,
        ));
    }, [q]),
    $n = C.useCallback((N, j) => {
      oe((O) => O.map((le) => (le.id === N ? { ...le, ...j } : le)));
    }, []),
    Ol = C.useCallback((N) => {
      oe((j) => j.map((O) => (O.id === N ? { ...O, deleted: !O.deleted } : O)));
    }, []),
    $l = C.useCallback(() => {
      (oe([
        { id: `clip-reset-${Date.now()}`, startTime: 0, endTime: b, speed: 1 },
      ]),
        be(null),
        Pe("已合并还原所有切分片段"));
    }, [b]);
  (C.useEffect(() => {
    const N = (j) => {
      var O;
      ["INPUT", "TEXTAREA"].includes(
        (O = j.target) == null ? void 0 : O.tagName,
      ) ||
        (j.code === "Space"
          ? (j.preventDefault(), xe((le) => !le))
          : j.code === "KeyS" && !j.metaKey && !j.ctrlKey
            ? (j.preventDefault(), vn())
            : (j.code === "Backspace" || j.code === "Delete") &&
              Te &&
              (pe((le) => le.filter((B) => B.id !== Te)), me(null)));
    };
    return (
      window.addEventListener("keydown", N),
      () => window.removeEventListener("keydown", N)
    );
  }, [Te, vn]),
    C.useEffect(() => {
      let N = 0,
        j = 0,
        O = !1,
        le = performance.now(),
        B = le;
      const Se = An ? ++An.current : 1,
        ze = () => O || (An ? An.current !== Se : !1),
        ce = Es(q, ae, H, a.playbackSpeed),
        Ze = (Ue) => {
          if (ze()) return;
          const Ie = (Ue - le) / 1e3,
            J = Math.min(0.05, Math.max(0.004, Ie > 0 ? Ie : 0.016));
          le = Ue;
          let ke = hn.current;
          if ((ne || ve) && !te) {
            const lt = !S && ge.current ? ge.current : null;
            let gt,
              yn = !1,
              Sr = !1;
            if (
              ve &&
              (Dt == null ? void 0 : Dt.current) !== null &&
              (Dt == null ? void 0 : Dt.current) !== void 0
            )
              ((gt = Math.max(0, (Ue - Dt.current) / 1e3)),
                gt >= ce.totalOutputDuration &&
                  ((gt = ce.totalOutputDuration), (Sr = !0)));
            else {
              const Bt =
                  lt && Number.isFinite(lt.currentTime) && q.length <= 1
                    ? lt.currentTime
                    : ke,
                Xt = Bf(ce, Bt, J, !ve);
              ((gt = Xt.outputTime), (yn = Xt.discontinuity), (Sr = Xt.ended));
            }
            const il = zs(ce, tn ? tn.current : 0),
              En = zs(ce, gt);
            (tn && (tn.current = gt), (ke = En.sourceTime));
            const xn = yn || il.sliceIndex !== En.sliceIndex;
            if (lt && !ze()) {
              const Bt = a.preservePitch ?? !0;
              if (
                ("preservesPitch" in lt && (lt.preservesPitch = Bt),
                Math.abs(lt.playbackRate - En.effectiveSpeed) > 0.01 &&
                  (lt.playbackRate = En.effectiveSpeed),
                xn || Math.abs(lt.currentTime - ke) > 0.12)
              )
                try {
                  lt.currentTime = ke;
                } catch {}
              lt.paused && !Sr && lt.play().catch(() => {});
            }
            ((hn.current = ke), W(ke));
          }
          const we =
              de.find((lt) => ke >= lt.startTime && ke <= lt.endTime) || null,
            He = Ps(re, ke),
            Qe = we ? we.scale : 1,
            it = we ? (we.mode === "follow-cursor" ? He.x : we.targetX) : 0.5,
            tt = we ? (we.mode === "follow-cursor" ? He.y : we.targetY) : 0.5,
            { stiffness: Mt, damping: dt } = Ts[a.springPreset],
            Ce = en.current,
            Be = Br(Ce.scale, Ce.scaleVel, Qe, Mt, dt, J),
            Ft = Br(Ce.focusX, Ce.focusXVel, it, Mt, dt, J),
            Tt = Br(Ce.focusY, Ce.focusYVel, tt, Mt, dt, J),
            Vt = Br(Ce.cursorX, Ce.cursorXVel, He.x, 380, 34, J),
            We = Br(Ce.cursorY, Ce.cursorYVel, He.y, 380, 34, J),
            je = we && a.webcamShrinkOnZoom ? 0.76 : 1,
            ol = Br(Ce.webcamScale, Ce.webcamScaleVel, je, Mt, dt, J);
          en.current = {
            scale: Be.value,
            scaleVel: Be.velocity,
            focusX: Ft.value,
            focusXVel: Ft.velocity,
            focusY: Tt.value,
            focusYVel: Tt.velocity,
            cursorX: Vt.value,
            cursorXVel: Vt.velocity,
            cursorY: We.value,
            cursorYVel: We.velocity,
            webcamScale: ol.value,
            webcamScaleVel: ol.velocity,
          };
          const rn = Ht.current;
          if (rn && !ze()) {
            const lt = rn.getContext("2d");
            if (lt) {
              const gt = ge.current,
                yn = Xf(
                  a.aspectRatio,
                  (gt == null ? void 0 : gt.videoWidth) || 1920,
                  (gt == null ? void 0 : gt.videoHeight) || 1080,
                );
              ((rn.width !== yn.width || rn.height !== yn.height) &&
                ((rn.width = yn.width), (rn.height = yn.height)),
                (Yr.current = Yf({
                  ctx: lt,
                  canvasW: rn.width,
                  canvasH: rn.height,
                  videoEl: gt,
                  webcamEl: vt.current,
                  isDemoMode: S,
                  timeSec: ke,
                  config: a,
                  springState: en.current,
                  mouseEvents: re,
                  areaCrop: $,
                })));
            }
          }
        },
        ye = (Ue) => {
          ((N = 0),
            !ze() &&
              ((B = Ue), Ze(Ue), ze() || (N = requestAnimationFrame(ye))));
        };
      return (
        (N = requestAnimationFrame(ye)),
        (j = window.setInterval(() => {
          if (ze()) return;
          const Ue = performance.now();
          ((typeof document < "u" && document.hidden) || Ue - B >= 48) &&
            ((B = Ue), Ze(Ue));
        }, 20)),
        () => {
          ((O = !0),
            N && (cancelAnimationFrame(N), (N = 0)),
            j && (clearInterval(j), (j = 0)));
        }
      );
    }, [ne, te, ve, S, ae, H, a, q, de, re, $]));
  const Qr = C.useCallback(
      (N) => {
        const j = Math.max(0, Math.min(b, N)),
          O = Es(q, ae, H, a.playbackSpeed),
          le = Cc(O, j);
        ((tn.current = le.outputTime),
          (hn.current = j),
          W(j),
          !S && ge.current && (ge.current.currentTime = j));
      },
      [q, a.playbackSpeed, b, S, H, ae],
    ),
    Ul = C.useCallback(() => {
      xe((N) => {
        const j = !N;
        return (
          !S &&
            ge.current &&
            (j ? ge.current.play().catch(() => {}) : ge.current.pause()),
          j
        );
      });
    }, [S]),
    Kr = C.useCallback(async () => {
      var N, j;
      if ((N = window.studioAPI) != null && N.openHud) {
        await window.studioAPI.openHud(!0);
        return;
      }
      if (
        (Je(!0), V(!0), c(null), (j = window.studioAPI) != null && j.getSources)
      ) {
        const O = await window.studioAPI.getSources();
        (V(!1), Array.isArray(O) ? ee(O) : (ee([]), c(O.error)));
      } else (V(!1), ee([]));
    }, []),
    Gr = C.useCallback(async () => {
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
    gn = C.useCallback(
      async (N, j, O) => {
        var Ue, Ie;
        (Je(!1),
          xe(!1),
          $e(0),
          g(j || null),
          (F.current = j || null),
          (dn.current = []),
          (fn.current = []));
        let le = !1,
          B = "";
        ((Dn.current = void 0),
          (lr.current =
            O != null && O.bounds
              ? {
                  mode: O.mode || "display",
                  x: O.bounds.x,
                  y: O.bounds.y,
                  width: O.bounds.width,
                  height: O.bounds.height,
                  scaleFactor: O.bounds.scaleFactor,
                }
              : null));
        try {
          if ((Ue = window.studioAPI) != null && Ue.startMouseTracker) {
            const J = await window.studioAPI.startMouseTracker(O);
            J && J.ok
              ? ((le = !0),
                (Dn.current = J.trackerStartEpochMs),
                J.target &&
                  J.target.width > 10 &&
                  J.target.height > 10 &&
                  (lr.current = {
                    mode:
                      J.target.mode ||
                      (O == null ? void 0 : O.mode) ||
                      "display",
                    x: J.target.x,
                    y: J.target.y,
                    width: J.target.width,
                    height: J.target.height,
                    scaleFactor: J.target.scaleFactor,
                  }))
              : (B =
                  (J == null ? void 0 : J.error) || "原生鼠标追踪器未能启动");
          } else {
            const J = await fetch("../api/tracker/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(O || {}),
              }),
              ke = await J.json().catch(() => ({}));
            J.ok && ke.ok
              ? ((le = !0),
                (Dn.current = ke.trackerStartEpochMs),
                ke.target &&
                  ke.target.width > 10 &&
                  ke.target.height > 10 &&
                  (lr.current = {
                    mode:
                      ke.target.mode ||
                      (O == null ? void 0 : O.mode) ||
                      "display",
                    x: ke.target.x,
                    y: ke.target.y,
                    width: ke.target.width,
                    height: ke.target.height,
                    scaleFactor: ke.target.scaleFactor,
                  }))
              : (B = (ke == null ? void 0 : ke.error) || `HTTP ${J.status}`);
          }
        } catch (J) {
          B = (J == null ? void 0 : J.message) || "追踪器请求异常";
        }
        Wt.current = le;
        const Se = (J) => {
          const ke = Date.now();
          fn.current.push({
            t: Math.max(0, performance.now() - pn.current),
            epochMs: ke,
            x: Math.max(
              0,
              Math.min(1, J.clientX / Math.max(1, window.innerWidth)),
            ),
            y: Math.max(
              0,
              Math.min(1, J.clientY / Math.max(1, window.innerHeight)),
            ),
            inBounds: !0,
            type:
              J.type === "mousedown"
                ? "down"
                : J.type === "mouseup"
                  ? "up"
                  : "move",
            button: J.button,
          });
        };
        (window.addEventListener("mousemove", Se),
          window.addEventListener("mousedown", Se));
        const ze = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
          ? "video/webm;codecs=vp9,opus"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
            ? "video/webm;codecs=vp9"
            : "video/webm";
        let ce;
        try {
          ce = new MediaRecorder(N, { mimeType: ze, videoBitsPerSecond: 12e6 });
        } catch (J) {
          (window.removeEventListener("mousemove", Se),
            window.removeEventListener("mousedown", Se),
            N.getTracks().forEach((ke) => ke.stop()),
            le &&
              ((Wt.current = !1),
              (Ie = window.studioAPI) != null && Ie.stopMouseTracker
                ? await window.studioAPI.stopMouseTracker().catch(() => {})
                : await fetch("../api/tracker/stop", { method: "POST" }).catch(
                    () => {},
                  )),
            Pe(
              `启动录制器失败: ${(J == null ? void 0 : J.message) || "不支持的媒体流格式"}`,
            ));
          return;
        }
        const Ze = N.getVideoTracks()[0],
          ye = () => {
            if (ce.state !== "inactive")
              try {
                ce.stop();
              } catch {}
          };
        (Ze == null || Ze.addEventListener("ended", ye),
          (ce.ondataavailable = (J) => {
            J.data && J.data.size > 0 && dn.current.push(J.data);
          }),
          (ce.onstop = async () => {
            var Ft, Tt, Vt;
            (Ze == null || Ze.removeEventListener("ended", ye),
              window.removeEventListener("mousemove", Se),
              window.removeEventListener("mousedown", Se),
              N.getTracks().forEach((We) => We.stop()),
              (Ft = window.studioAPI) != null &&
                Ft.clearMask &&
                (await window.studioAPI.clearMask()));
            const J = Math.max(1, (performance.now() - pn.current) / 1e3);
            let ke = [],
              we = Dn.current;
            if (Wt.current)
              if (
                ((Wt.current = !1),
                (Tt = window.studioAPI) != null && Tt.stopMouseTracker)
              ) {
                const We = await window.studioAPI
                  .stopMouseTracker()
                  .catch(() => null);
                We != null &&
                  We.ok &&
                  Array.isArray(We.events) &&
                  ((ke = We.events),
                  We.trackerStartEpochMs && (we = We.trackerStartEpochMs));
              } else
                try {
                  const We = await fetch("../api/tracker/stop", {
                    method: "POST",
                  });
                  if (We.ok) {
                    const je = await We.json();
                    je != null &&
                      je.ok &&
                      Array.isArray(je.events) &&
                      ((ke = je.events),
                      je.trackerStartEpochMs && (we = je.trackerStartEpochMs));
                  }
                } catch {}
            const He = le && ke.length > 0,
              Qe = fc(
                He
                  ? {
                      events: ke,
                      recordStartEpochMs: rr.current,
                      trackerStartEpochMs: we,
                      captureBounds: lr.current,
                      areaCrop: F.current,
                    }
                  : {
                      events: fn.current,
                      recordStartEpochMs: rr.current,
                      trackerStartEpochMs: rr.current,
                      captureBounds: null,
                      areaCrop: F.current,
                    },
              ),
              it = new Blob(dn.current, { type: ze }),
              tt = URL.createObjectURL(it);
            (h && URL.revokeObjectURL(h), L(tt), v(!1), ue(!1));
            const Mt = Number(J.toFixed(2));
            (T(Mt),
              A(0),
              Z(Mt),
              W(0),
              oe([
                {
                  id: `clip-${Date.now()}`,
                  startTime: 0,
                  endTime: Mt,
                  speed: 1,
                },
              ]),
              be(null),
              Re(Qe));
            const dt = dc(Qe, J);
            (pe(dt), me(((Vt = dt[0]) == null ? void 0 : Vt.id) || null));
            const Ce = Qe.filter((We) => We.type === "down").length,
              Be = F.current
                ? ` · 区域裁剪 ${F.current.pxW}×${F.current.pxH}`
                : "";
            (Pe(
              He
                ? `录制完成 (${J.toFixed(1)}s${Be}) — 原生追踪到录区内 ${Ce} 次鼠标点击，已生成 ${dt.length} 个自动缩放镜头`
                : le
                  ? `录制完成 (${J.toFixed(1)}s${Be}) — 录制期间录区内无点击事件，可点击预览画面手动添加缩放焦点`
                  : `录制完成 (${J.toFixed(1)}s${Be}) — 原生全局追踪未启用 (${B || "已降级为窗口内事件"})，可点击画面手动对焦`,
            ),
              ge.current &&
                ((ge.current.src = tt),
                (ge.current.currentTime = 0),
                ge.current.play().catch(() => {}),
                xe(!0)));
          }),
          (Jt.current = ce),
          (pn.current = performance.now()),
          (rr.current = Date.now()),
          ce.start(200),
          ue(!0),
          Pe(
            le
              ? "正在录制屏幕与原生全局鼠标轨迹... 在目标录区点击鼠标将自动生成缩放关键帧"
              : `正在录制屏幕 (原生追踪未就绪: ${B || "已降级为窗口内光标跟踪"})`,
          ));
      },
      [h],
    ),
    or = C.useCallback(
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
                .forEach((B) => j.addTrack(B));
            } catch {}
          const O = {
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
          await gn(j, null, O);
        } catch (j) {
          c(
            (j == null ? void 0 : j.message) ||
              "无法启动指定源录制，请尝试调用系统屏幕选择器",
          );
        }
      },
      [y, gn],
    ),
    xr = C.useCallback(async () => {
      try {
        const N = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 60 },
          audio: y,
        });
        await gn(N, null, { mode: "display" });
      } catch (N) {
        c((N == null ? void 0 : N.message) || "已取消屏幕录制选择");
      }
    }, [y, gn]),
    Mn = C.useCallback(() => {
      var N, j, O;
      ((j = (N = window.studioAPI) == null ? void 0 : N.clearMask) == null ||
        j.call(N),
        Jt.current && Jt.current.state !== "inactive"
          ? Jt.current.stop()
          : Wt.current &&
            ((Wt.current = !1),
            (O = window.studioAPI) != null && O.stopMouseTracker
              ? window.studioAPI.stopMouseTracker().catch(() => {})
              : fetch("../api/tracker/stop", { method: "POST" }).catch(
                  () => {},
                )));
    }, []);
  C.useEffect(() => {
    var O, le;
    if (!((O = window.studioAPI) != null && O.onCommandStartRecord)) return;
    const N = window.studioAPI.onCommandStartRecord(async (B) => {
        var Se;
        try {
          (Q(B.micEnabled),
            B.cameraEnabled && !kt.current
              ? await Cn()
              : !B.cameraEnabled && kt.current && (await Cn()));
          let ze = B.sourceId,
            ce;
          if ((Se = window.studioAPI) != null && Se.getSources) {
            const ye = await window.studioAPI.getSources();
            Array.isArray(ye) &&
              ye.length > 0 &&
              ((ce =
                ye.find((Ue) => Ue.id === ze) ||
                ye.find((Ue) => Ue.isScreen) ||
                ye[0]),
              !ze && ce && (ze = ce.id));
          }
          const Ze = {
            mode: B.mode,
            displayId: B.displayId ?? (ce == null ? void 0 : ce.displayId),
            windowId: B.windowId ?? (ce == null ? void 0 : ce.windowId),
            windowName: B.windowName ?? (ce && !ce.isScreen ? ce.name : void 0),
            bounds:
              B.bounds ||
              (ce && ce.screenWidth > 0 && ce.screenHeight > 0
                ? {
                    x: ce.boundsX ?? 0,
                    y: ce.boundsY ?? 0,
                    width: ce.screenWidth,
                    height: ce.screenHeight,
                    scaleFactor: ce.scaleFactor ?? 2,
                  }
                : null),
          };
          if (ze) {
            const ye = await navigator.mediaDevices.getUserMedia({
              audio: !1,
              video: {
                mandatory: {
                  chromeMediaSource: "desktop",
                  chromeMediaSourceId: ze,
                  maxWidth: 3840,
                  maxHeight: 2160,
                  maxFrameRate: 60,
                },
              },
            });
            if (B.micEnabled)
              try {
                (
                  await navigator.mediaDevices.getUserMedia({
                    audio: !0,
                    video: !1,
                  })
                )
                  .getAudioTracks()
                  .forEach((Ie) => ye.addTrack(Ie));
              } catch {}
            await gn(ye, B.areaCrop || null, Ze);
          } else {
            const ye = await navigator.mediaDevices.getDisplayMedia({
              video: { frameRate: 60 },
              audio: B.micEnabled,
            });
            await gn(ye, B.areaCrop || null, Ze);
          }
        } catch (ze) {
          Pe(
            `从悬浮工具栏启动录制失败: ${(ze == null ? void 0 : ze.message) || "请检查录制权限"}`,
          );
        }
      }),
      j =
        (le = window.studioAPI) != null && le.onCommandStopRecord
          ? window.studioAPI.onCommandStopRecord(() => {
              Mn();
            })
          : () => {};
    return () => {
      (N(), j());
    };
  }, [Mn, Cn, gn]);
  const Bo = C.useCallback(
      (N) => {
        var le;
        const j = (le = N.target.files) == null ? void 0 : le[0];
        if (!j) return;
        const O = URL.createObjectURL(j);
        (h && URL.revokeObjectURL(h),
          L(O),
          v(!1),
          Re([]),
          pe([]),
          me(null),
          ge.current &&
            ((ge.current.src = O),
            (ge.current.onloadedmetadata = () => {
              var ze, ce;
              const B = Number(
                Math.max(
                  1,
                  ((ze = ge.current) == null ? void 0 : ze.duration) || 10,
                ).toFixed(2),
              );
              (T(B),
                A(0),
                Z(B),
                W(0),
                oe([
                  {
                    id: `clip-${Date.now()}`,
                    startTime: 0,
                    endTime: B,
                    speed: 1,
                  },
                ]),
                be(null));
              const Se = {
                id: `zoom-${Date.now()}`,
                startTime: Number((B * 0.2).toFixed(2)),
                endTime: Number(Math.min(B, B * 0.55).toFixed(2)),
                scale: 1.9,
                targetX: 0.5,
                targetY: 0.5,
                mode: "manual",
              };
              (pe([Se]),
                me(Se.id),
                (ce = ge.current) == null || ce.play().catch(() => {}),
                xe(!0),
                Pe(
                  `已导入视频「${j.name}」— 点击画面任意位置可设置缩放焦点，或在下方时间轴添加缩放块`,
                ));
            })));
      },
      [h],
    ),
    ir = C.useCallback(
      (N) => {
        const j = Ht.current,
          O = Yr.current;
        if (!j || !O) return;
        const le = j.getBoundingClientRect(),
          B = ((N.clientX - le.left) / Math.max(1, le.width)) * j.width,
          Se = ((N.clientY - le.top) / Math.max(1, le.height)) * j.height,
          ze = Math.max(
            0.05,
            Math.min(0.95, (B - O.frameX) / Math.max(1, O.frameW)),
          ),
          ce = Math.max(
            0.05,
            Math.min(0.95, (Se - O.frameY) / Math.max(1, O.frameH)),
          ),
          Ze =
            de.find((ye) => D >= ye.startTime && D <= ye.endTime) ||
            de.find((ye) => ye.id === Te);
        if (Ze)
          (pe((ye) =>
            ye.map((Ue) =>
              Ue.id === Ze.id
                ? {
                    ...Ue,
                    mode: "manual",
                    targetX: Number(ze.toFixed(3)),
                    targetY: Number(ce.toFixed(3)),
                  }
                : Ue,
            ),
          ),
            me(Ze.id),
            Pe(
              `已将缩放焦点更新至 (${Math.round(ze * 100)}%, ${Math.round(ce * 100)}%)`,
            ));
        else {
          const ye = Math.max(0, Number((D - 0.2).toFixed(2))),
            Ue = Math.min(b, Number((ye + 2.2).toFixed(2))),
            Ie = {
              id: `zoom-${Date.now()}`,
              startTime: ye,
              endTime: Math.max(ye + 0.6, Ue),
              scale: 2,
              targetX: Number(ze.toFixed(3)),
              targetY: Number(ce.toFixed(3)),
              mode: "manual",
            };
          (pe((J) => [...J, Ie].sort((ke, we) => ke.startTime - we.startTime)),
            me(Ie.id),
            Pe(
              `已在 ${ye.toFixed(1)}s 处新建缩放块，焦点位于 (${Math.round(ze * 100)}%, ${Math.round(ce * 100)}%)`,
            ));
        }
      },
      [D, b, Te, de],
    ),
    wr = C.useCallback(() => {
      const N = Math.max(0, Number(D.toFixed(2))),
        j = Math.min(b, Number((N + 2).toFixed(2))),
        O = Ps(re, D),
        le = {
          id: `zoom-${Date.now()}`,
          startTime: N,
          endTime: Math.max(N + 0.6, j),
          scale: 2,
          targetX: Number(O.x.toFixed(3)),
          targetY: Number(O.y.toFixed(3)),
          mode: re.length > 0 ? "follow-cursor" : "manual",
        };
      (pe((B) => [...B, le].sort((Se, ze) => Se.startTime - ze.startTime)),
        me(le.id));
    }, [D, b, re]),
    kr = C.useCallback((N, j) => {
      pe((O) => O.map((le) => (le.id === N ? { ...le, ...j } : le)));
    }, []),
    Zr = C.useCallback(
      (N) => {
        (pe((j) => j.filter((O) => O.id !== N)), Te === N && me(null));
      },
      [Te],
    ),
    Xo = C.useCallback(() => {
      var j;
      if (re.length === 0) {
        Pe("当前视频无系统鼠标轨迹数据，可点击预览画面直接手动添加缩放焦点");
        return;
      }
      const N = dc(re, b);
      (pe(N),
        me(((j = N[0]) == null ? void 0 : j.id) || null),
        Pe(`已根据鼠标点击事件重新生成 ${N.length} 个自动缩放区间`));
    }, [re, b]),
    Yo = C.useCallback(() => {
      var j;
      const N = cc();
      (v(!0),
        T(N.duration),
        A(0),
        Z(N.duration),
        W(0),
        oe([{ id: "clip-demo", startTime: 0, endTime: N.duration, speed: 1 }]),
        be(null),
        Re(N.mouseEvents),
        pe(N.zoomSegments),
        me(((j = N.zoomSegments[0]) == null ? void 0 : j.id) || null),
        xe(!0),
        Pe("已恢复内置交互演示工程"));
    }, []),
    qr = C.useCallback(() => {
      var N;
      (N = jn.current) == null || N.abort();
    }, []),
    nn = C.useCallback(async () => {
      var ke;
      const N = Ht.current;
      if (!N || ve) return;
      const j = Es(q, ae, H, a.playbackSpeed);
      if (j.slices.length === 0 || j.totalOutputDuration <= 0.05) {
        Pe(
          "导出失败：所有片段均已被标记跳过或有效时长为 0，请至少保留一段有效画面",
        );
        return;
      }
      const O = new AbortController();
      ((jn.current = O), et(!0), Ae(0), xe(!1));
      const le = N.captureStream(60),
        B = [...le.getVideoTracks()];
      let Se = null;
      if (!a.audioMuted)
        try {
          const we = window.AudioContext || window.webkitAudioContext;
          if (we) {
            (!mn.current || mn.current.state === "closed") &&
              (mn.current = new we());
            const He = mn.current;
            if (
              (He.state === "suspended" && (await He.resume().catch(() => {})),
              (Se = He.createMediaStreamDestination()),
              !S && ge.current)
            )
              (Fn.current ||
                ((Fn.current = He.createMediaElementSource(ge.current)),
                Fn.current.connect(He.destination)),
                Fn.current.connect(Se));
            else if (S) {
              const it = He.createOscillator(),
                tt = He.createGain();
              ((it.type = "sine"),
                (it.frequency.value = 440),
                (tt.gain.value = 1e-4),
                it.connect(tt),
                tt.connect(Se),
                it.start(),
                O.signal.addEventListener("abort", () => {
                  try {
                    (it.stop(), it.disconnect());
                  } catch {}
                }));
            }
            const Qe = Se.stream.getAudioTracks()[0];
            Qe && B.push(Qe);
          }
        } catch {
          if (!S && ge.current && ge.current.captureStream)
            try {
              ge.current
                .captureStream()
                .getAudioTracks()
                .forEach((He) => B.push(He));
            } catch {}
        }
      const ze = new MediaStream(B),
        ce =
          MediaRecorder.isTypeSupported("video/mp4;codecs=avc1,mp4a.40.2") ||
          MediaRecorder.isTypeSupported("video/mp4;codecs=avc1"),
        Ze = ce
          ? MediaRecorder.isTypeSupported("video/mp4;codecs=avc1,mp4a.40.2")
            ? "video/mp4;codecs=avc1,mp4a.40.2"
            : "video/mp4;codecs=avc1"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
            ? "video/webm;codecs=vp9,opus"
            : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
              ? "video/webm;codecs=vp9"
              : "video/webm",
        ye = ce ? "mp4" : "webm",
        Ue = async (we, He) => {
          (Math.abs(we.currentTime - He) < 0.015 && we.readyState >= 2) ||
            (await new Promise((Qe, it) => {
              let tt = !1;
              const Mt = window.setTimeout(() => {
                  tt || ((tt = !0), Be(), Qe());
                }, 1200),
                dt = () => {
                  tt || ((tt = !0), Be(), Qe());
                },
                Ce = () => {
                  tt || ((tt = !0), Be(), it(new Error("视频解码或定位失败")));
                },
                Be = () => {
                  (clearTimeout(Mt),
                    we.removeEventListener("seeked", dt),
                    we.removeEventListener("error", Ce));
                };
              (we.addEventListener("seeked", dt, { once: !0 }),
                we.addEventListener("error", Ce, { once: !0 }));
              try {
                we.currentTime = He;
              } catch (Ft) {
                (Be(), it(Ft));
              }
            }));
        };
      let Ie = null;
      const J = () => {
        if (
          ((Dt.current = null),
          Ie !== null && (clearInterval(Ie), (Ie = null)),
          Se && Fn.current)
        )
          try {
            Fn.current.disconnect(Se);
          } catch {}
        (le.getTracks().forEach((we) => we.stop()),
          Se == null || Se.stream.getTracks().forEach((we) => we.stop()),
          !S && ge.current && ge.current.pause(),
          xe(!1),
          et(!1));
      };
      try {
        const we = j.slices[0];
        if (
          ((tn.current = 0),
          (hn.current = we.sourceStart),
          W(we.sourceStart),
          (en.current = pc()),
          !S && ge.current)
        ) {
          ge.current.pause();
          const Ce = a.preservePitch ?? !0;
          ("preservesPitch" in ge.current && (ge.current.preservesPitch = Ce),
            (ge.current.playbackRate = we.effectiveSpeed),
            await Ue(ge.current, we.sourceStart));
        }
        if (O.signal.aborted) {
          (J(), Pe("已取消视频导出"));
          return;
        }
        const He = [],
          Qe = new MediaRecorder(ze, {
            mimeType: Ze,
            videoBitsPerSecond: 16e6,
            audioBitsPerSecond: 192e3,
          });
        Qe.ondataavailable = (Ce) => {
          Ce.data && Ce.data.size > 0 && He.push(Ce.data);
        };
        const it = new Promise((Ce, Be) => {
          ((Qe.onerror = () => Be(new Error("MediaRecorder 编码导出异常"))),
            (Qe.onstop = () => {
              O.signal.aborted ? Ce(null) : Ce(new Blob(He, { type: Ze }));
            }));
        });
        O.signal.addEventListener("abort", () => {
          if (Qe.state !== "inactive")
            try {
              Qe.stop();
            } catch {}
        });
        const tt = performance.now();
        ((Dt.current = tt),
          Qe.start(100),
          xe(!0),
          !S && ge.current && (await ge.current.play().catch(() => {})));
        const Mt = j.totalOutputDuration * 1e3;
        Ie = window.setInterval(() => {
          if (O.signal.aborted) {
            Ie !== null && clearInterval(Ie);
            return;
          }
          const Ce = performance.now() - tt,
            Be = Math.min(99, Math.round((Ce / Math.max(100, Mt)) * 100));
          (Ae(Be),
            Ce >= Mt &&
              (Ie !== null && (clearInterval(Ie), (Ie = null)),
              Qe.state !== "inactive" && Qe.stop()));
        }, 40);
        const dt = await it;
        if ((J(), !dt || O.signal.aborted)) {
          Pe("已取消视频导出");
          return;
        }
        if ((Ae(100), (ke = window.studioAPI) != null && ke.saveVideo)) {
          const Ce = await dt.arrayBuffer(),
            Be = await window.studioAPI.saveVideo(Ce, ye);
          !Be.canceled && Be.filePath
            ? Pe(
                `视频已成功导出 (${j.totalOutputDuration.toFixed(1)}s) 至: ${Be.filePath}`,
              )
            : Pe("已取消导出保存");
        } else {
          try {
            const Ft = await dt.arrayBuffer(),
              Tt = await fetch(`../api/export?ext=${ye}`, {
                method: "POST",
                headers: { "Content-Type": "application/octet-stream" },
                body: Ft,
              });
            if (Tt.ok) {
              const Vt = await Tt.json();
              if (Vt.downloadUrl) {
                const We = document.createElement("a");
                ((We.href = Vt.downloadUrl),
                  (We.download = Vt.fileName || `ScreenStudio-Export.${ye}`),
                  document.body.appendChild(We),
                  We.click(),
                  We.remove(),
                  Pe(
                    `视频已导出保存 (${Vt.fileName} · 时长 ${j.totalOutputDuration.toFixed(1)}s)`,
                  ));
                return;
              }
            }
          } catch {}
          const Ce = URL.createObjectURL(dt),
            Be = document.createElement("a");
          ((Be.href = Ce),
            (Be.download = `ScreenStudio-Export.${ye}`),
            Be.click(),
            setTimeout(() => URL.revokeObjectURL(Ce), 1e4),
            Pe(
              `视频已合成并开始下载 (时长 ${j.totalOutputDuration.toFixed(1)}s)`,
            ));
        }
      } catch (we) {
        (J(),
          Pe(
            `导出中断: ${(we == null ? void 0 : we.message) || "发生未知错误"}`,
          ));
      }
    }, [q, a.audioMuted, a.playbackSpeed, a.preservePitch, S, ve, H, ae]);
  return (
    C.useEffect(() => {
      window.__screenStudioTest = {
        loadSyntheticProject: async (N) => {
          (xe(!1),
            N.config && d((j) => ({ ...j, ...N.config })),
            T(N.duration),
            A(0),
            Z(N.duration),
            W(0),
            (hn.current = 0),
            (tn.current = 0),
            oe(N.clipSegments),
            pe(N.zoomSegments),
            Re(N.mouseEvents),
            N.videoUrl && ge.current
              ? (L(N.videoUrl),
                v(!1),
                (ge.current.src = N.videoUrl),
                await new Promise((j, O) => {
                  if (!ge.current) return j();
                  ((ge.current.onloadeddata = () => j()),
                    (ge.current.onerror = () =>
                      O(new Error("Failed to load synthetic video"))));
                }))
              : v(!!(N.isDemoMode ?? !0)));
        },
        triggerExport: () => nn(),
        cancelExport: () => qr(),
        getState: () => ({
          isExporting: ve,
          exportProgress: Ye,
          currentTime: hn.current,
          scale: en.current.scale,
          focusX: en.current.focusX,
          focusY: en.current.focusY,
          statusBanner: wt,
        }),
      };
    }, [Ye, qr, nn, ve, wt]),
    s.jsxs("div", {
      className:
        "h-screen w-screen flex flex-col bg-[#0c0d10] text-zinc-100 overflow-hidden select-none",
      children: [
        s.jsx("video", {
          ref: ge,
          className: "hidden",
          playsInline: !0,
          muted: !1,
        }),
        s.jsx("video", {
          ref: vt,
          className: "hidden",
          playsInline: !0,
          muted: !0,
        }),
        s.jsxs("header", {
          className: `h-13 bg-[#12141a] border-b border-[#222632] flex items-center justify-between ${(tl = window.studioAPI) != null && tl.isDesktopApp ? "pl-20" : "pl-4"} pr-4 py-2.5 app-drag-region shrink-0`,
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
                      children: s.jsx(_s, { className: "w-4 h-4 text-white" }),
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
                              (nl = window.studioAPI) != null && nl.isDesktopApp
                                ? "macOS Desktop + Floating HUD"
                                : Ve.hasNativeTracker
                                  ? "Workbench + Native Tracker"
                                  : "Web Workbench Mode",
                          }),
                        ],
                      }),
                    }),
                  ],
                }),
                s.jsx("div", { className: "h-4 w-px bg-[#262b38] mx-1" }),
                te
                  ? s.jsxs("button", {
                      onClick: Mn,
                      className:
                        "flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold animate-pulse shadow-lg transition",
                      children: [
                        s.jsx(Nc, { className: "w-3.5 h-3.5 fill-white" }),
                        "停止录制 (",
                        he,
                        "s · 已捕获 ",
                        _e,
                        " 次点击)",
                      ],
                    })
                  : s.jsxs("div", {
                      className: "flex items-center gap-2",
                      children: [
                        s.jsxs("button", {
                          onClick:
                            (rl = window.studioAPI) != null && rl.isDesktopApp
                              ? Kr
                              : xr,
                          className:
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-sm transition",
                          children: [
                            s.jsx(jc, { className: "w-3.5 h-3.5" }),
                            (ll = window.studioAPI) != null && ll.isDesktopApp
                              ? "桌面悬浮录制条 (Display / Window / Area / Device)"
                              : Ve.hasNativeTracker
                                ? "在工作台内直接录制 (连动 macOS 原生鼠标追踪)"
                                : "在工作台内录制屏幕 (浏览器标准录制)",
                          ],
                        }),
                        !((Wl = window.studioAPI) != null && Wl.isDesktopApp) &&
                          Ve.desktopAppInstalled &&
                          s.jsx("button", {
                            onClick: Gr,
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
                    s.jsx($f, { className: "w-3.5 h-3.5 text-indigo-400" }),
                    "导入视频",
                    s.jsx("input", {
                      type: "file",
                      accept: "video/*",
                      onChange: Bo,
                      className: "hidden",
                    }),
                  ],
                }),
                !S &&
                  s.jsx("button", {
                    onClick: Yo,
                    className:
                      "px-2.5 py-1.5 rounded-lg bg-[#181b24] hover:bg-[#212632] text-xs text-zinc-400 hover:text-zinc-200 transition",
                    children: "切回演示工程",
                  }),
              ],
            }),
            wt &&
              s.jsxs("div", {
                className:
                  "hidden xl:flex items-center gap-1.5 bg-[#171a22] border border-[#252a37] px-3 py-1 rounded-full text-[11px] text-zinc-300 max-w-md truncate",
                children: [
                  s.jsx(wf, {
                    className: "w-3.5 h-3.5 text-emerald-400 shrink-0",
                  }),
                  s.jsx("span", { className: "truncate", children: wt }),
                ],
              }),
            s.jsx("div", {
              className: "flex items-center gap-2.5 app-no-drag",
              children: ve
                ? s.jsxs("div", {
                    className: "flex items-center gap-2",
                    children: [
                      s.jsxs("button", {
                        disabled: !0,
                        className:
                          "flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600/70 text-white text-xs font-semibold shadow",
                        children: [
                          s.jsx(Nf, { className: "w-3.5 h-3.5 animate-spin" }),
                          "正在渲染导出 (",
                          Ye,
                          "%)",
                        ],
                      }),
                      s.jsx("button", {
                        onClick: qr,
                        className:
                          "px-2.5 py-1.5 rounded-lg bg-rose-600/25 hover:bg-rose-600/40 border border-rose-500/40 text-rose-200 text-xs font-medium transition",
                        children: "取消导出",
                      }),
                    ],
                  })
                : s.jsxs("button", {
                    onClick: nn,
                    disabled: te,
                    className:
                      "flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow transition",
                    children: [
                      s.jsx(Sf, { className: "w-3.5 h-3.5" }),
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
                    ref: Ht,
                    onClick: ir,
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
                        s.jsx(xc, { className: "w-3.5 h-3.5" }),
                        "画布点选对焦：点击预览画面任意位置即可将镜头聚焦到该处",
                      ],
                    }),
                    s.jsx("span", { children: "·" }),
                    s.jsxs("span", {
                      className: "flex items-center gap-1",
                      children: [
                        s.jsx(yf, {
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
            s.jsx(Kf, {
              config: a,
              hasWebcamStream: a.webcamEnabled,
              onChange: On,
              onToggleWebcamDevice: Cn,
            }),
          ],
        }),
        s.jsx(Qf, {
          duration: b,
          currentTime: D,
          trimStart: ae,
          trimEnd: H,
          isPlaying: ne,
          clipSegments: q,
          selectedClipId: Oe,
          zoomSegments: de,
          selectedSegmentId: Te,
          mouseEvents: re,
          onSeek: Qr,
          onTogglePlay: Ul,
          onTrimChange: (N, j) => {
            (A(N), Z(j), (D < N || D > j) && Qr(N));
          },
          onSelectClip: be,
          onSplitClipAtPlayhead: vn,
          onUpdateClip: $n,
          onDeleteOrRestoreClip: Ol,
          onResetClips: $l,
          onSelectSegment: me,
          onAddSegment: wr,
          onUpdateSegment: kr,
          onDeleteSegment: Zr,
          onRegenerateAutoZoom: Xo,
        }),
        s.jsx(Gf, {
          isOpen: De,
          sources: R,
          loading: z,
          error: _,
          micEnabled: y,
          webcamEnabled: a.webcamEnabled,
          onRefresh: Kr,
          onToggleMic: () => Q((N) => !N),
          onToggleWebcam: Cn,
          onSelectSourceAndRecord: or,
          onBrowserFallbackRecord: xr,
          onClose: () => Je(!1),
        }),
      ],
    })
  );
}
mf.createRoot(document.getElementById("root")).render(
  s.jsx(C.StrictMode, { children: s.jsx(tp, {}) }),
);
