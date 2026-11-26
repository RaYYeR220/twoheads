#!/usr/bin/env node
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/constants.js
var require_constants = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/constants.js"(exports, module) {
    "use strict";
    var SEMVER_SPEC_VERSION = "2.0.0";
    var MAX_LENGTH = 256;
    var MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
    9007199254740991;
    var MAX_SAFE_COMPONENT_LENGTH = 16;
    var MAX_SAFE_BUILD_LENGTH = MAX_LENGTH - 6;
    var WHITESPACE_CHARACTERS = [
      "	",
      "\n",
      "\v",
      "\f",
      "\r",
      " ",
      "\xA0",
      "\u1680",
      "\u2000",
      "\u2001",
      "\u2002",
      "\u2003",
      "\u2004",
      "\u2005",
      "\u2006",
      "\u2007",
      "\u2008",
      "\u2009",
      "\u200A",
      "\u2028",
      "\u2029",
      "\u202F",
      "\u205F",
      "\u3000",
      "\uFEFF"
    ];
    var RELEASE_TYPES = [
      "major",
      "premajor",
      "minor",
      "preminor",
      "patch",
      "prepatch",
      "prerelease"
    ];
    module.exports = {
      MAX_LENGTH,
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_SAFE_INTEGER,
      WHITESPACE_CHARACTERS,
      RELEASE_TYPES,
      SEMVER_SPEC_VERSION,
      FLAG_INCLUDE_PRERELEASE: 1,
      FLAG_LOOSE: 2
    };
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/debug.js
var require_debug = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/debug.js"(exports, module) {
    "use strict";
    var debug = typeof process === "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...args) => console.error("SEMVER", ...args) : () => {
    };
    module.exports = debug;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/re.js
var require_re = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/re.js"(exports, module) {
    "use strict";
    var {
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_LENGTH
    } = require_constants();
    var debug = require_debug();
    exports = module.exports = {};
    var re = exports.re = [];
    var safeRe = exports.safeRe = [];
    var src = exports.src = [];
    var safeSrc = exports.safeSrc = [];
    var t = exports.t = {};
    var R = 0;
    var LETTERDASHNUMBER = "[a-zA-Z0-9-]";
    var safeRegexReplacements = [
      ["\\s", 1],
      ["\\d", MAX_LENGTH],
      [LETTERDASHNUMBER, MAX_SAFE_BUILD_LENGTH]
    ];
    var makeSafeRegex = (value) => {
      for (const [token, max] of safeRegexReplacements) {
        value = value.split(`${token}*`).join(`${token}{0,${max}}`).split(`${token}+`).join(`${token}{1,${max}}`);
      }
      return value;
    };
    var createToken = (name, value, isGlobal) => {
      const safe = makeSafeRegex(value);
      const index2 = R++;
      debug(name, index2, value);
      t[name] = index2;
      src[index2] = value;
      safeSrc[index2] = safe;
      re[index2] = new RegExp(value, isGlobal ? "g" : void 0);
      safeRe[index2] = new RegExp(safe, isGlobal ? "g" : void 0);
    };
    createToken("NUMERICIDENTIFIER", "0|[1-9]\\d*");
    createToken("NUMERICIDENTIFIERLOOSE", "\\d+");
    createToken("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${LETTERDASHNUMBER}*`);
    createToken("MAINVERSION", `(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})`);
    createToken("MAINVERSIONLOOSE", `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASEIDENTIFIER", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIER]})`);
    createToken("PRERELEASEIDENTIFIERLOOSE", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASE", `(?:-(${src[t.PRERELEASEIDENTIFIER]}(?:\\.${src[t.PRERELEASEIDENTIFIER]})*))`);
    createToken("PRERELEASELOOSE", `(?:-?(${src[t.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${src[t.PRERELEASEIDENTIFIERLOOSE]})*))`);
    createToken("BUILDIDENTIFIER", `${LETTERDASHNUMBER}+`);
    createToken("BUILD", `(?:\\+(${src[t.BUILDIDENTIFIER]}(?:\\.${src[t.BUILDIDENTIFIER]})*))`);
    createToken("FULLPLAIN", `v?${src[t.MAINVERSION]}${src[t.PRERELEASE]}?${src[t.BUILD]}?`);
    createToken("FULL", `^${src[t.FULLPLAIN]}$`);
    createToken("LOOSEPLAIN", `[v=\\s]*${src[t.MAINVERSIONLOOSE]}${src[t.PRERELEASELOOSE]}?${src[t.BUILD]}?`);
    createToken("LOOSE", `^${src[t.LOOSEPLAIN]}$`);
    createToken("GTLT", "((?:<|>)?=?)");
    createToken("XRANGEIDENTIFIERLOOSE", `${src[t.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`);
    createToken("XRANGEIDENTIFIER", `${src[t.NUMERICIDENTIFIER]}|x|X|\\*`);
    createToken("XRANGEPLAIN", `[v=\\s]*(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:${src[t.PRERELEASE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGEPLAINLOOSE", `[v=\\s]*(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:${src[t.PRERELEASELOOSE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAIN]}$`);
    createToken("XRANGELOOSE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COERCEPLAIN", `${"(^|[^\\d])(\\d{1,"}${MAX_SAFE_COMPONENT_LENGTH}})(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?`);
    createToken("COERCE", `${src[t.COERCEPLAIN]}(?:$|[^\\d])`);
    createToken("COERCEFULL", src[t.COERCEPLAIN] + `(?:${src[t.PRERELEASE]})?(?:${src[t.BUILD]})?(?:$|[^\\d])`);
    createToken("COERCERTL", src[t.COERCE], true);
    createToken("COERCERTLFULL", src[t.COERCEFULL], true);
    createToken("LONETILDE", "(?:~>?)");
    createToken("TILDETRIM", `(\\s*)${src[t.LONETILDE]}\\s+`, true);
    exports.tildeTrimReplace = "$1~";
    createToken("TILDE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAIN]}$`);
    createToken("TILDELOOSE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("LONECARET", "(?:\\^)");
    createToken("CARETTRIM", `(\\s*)${src[t.LONECARET]}\\s+`, true);
    exports.caretTrimReplace = "$1^";
    createToken("CARET", `^${src[t.LONECARET]}${src[t.XRANGEPLAIN]}$`);
    createToken("CARETLOOSE", `^${src[t.LONECARET]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COMPARATORLOOSE", `^${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]})$|^$`);
    createToken("COMPARATOR", `^${src[t.GTLT]}\\s*(${src[t.FULLPLAIN]})$|^$`);
    createToken("COMPARATORTRIM", `(\\s*)${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]}|${src[t.XRANGEPLAIN]})`, true);
    exports.comparatorTrimReplace = "$1$2$3";
    createToken("HYPHENRANGE", `^\\s*(${src[t.XRANGEPLAIN]})\\s+-\\s+(${src[t.XRANGEPLAIN]})\\s*$`);
    createToken("HYPHENRANGELOOSE", `^\\s*(${src[t.XRANGEPLAINLOOSE]})\\s+-\\s+(${src[t.XRANGEPLAINLOOSE]})\\s*$`);
    createToken("STAR", "(<|>)?=?\\s*\\*");
    createToken("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$");
    createToken("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/parse-options.js
var require_parse_options = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/parse-options.js"(exports, module) {
    "use strict";
    var looseOption = Object.freeze({ loose: true });
    var emptyOpts = Object.freeze({});
    var parseOptions = (options) => {
      if (!options) {
        return emptyOpts;
      }
      if (typeof options !== "object") {
        return looseOption;
      }
      return options;
    };
    module.exports = parseOptions;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/identifiers.js
var require_identifiers = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/identifiers.js"(exports, module) {
    "use strict";
    var numeric = /^[0-9]+$/;
    var compareIdentifiers = (a, b) => {
      if (typeof a === "number" && typeof b === "number") {
        return a === b ? 0 : a < b ? -1 : 1;
      }
      const anum = numeric.test(a);
      const bnum = numeric.test(b);
      if (anum && bnum) {
        a = +a;
        b = +b;
      }
      return a === b ? 0 : anum && !bnum ? -1 : bnum && !anum ? 1 : a < b ? -1 : 1;
    };
    var rcompareIdentifiers = (a, b) => compareIdentifiers(b, a);
    module.exports = {
      compareIdentifiers,
      rcompareIdentifiers
    };
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/semver.js
var require_semver = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/semver.js"(exports, module) {
    "use strict";
    var debug = require_debug();
    var { MAX_LENGTH, MAX_SAFE_INTEGER } = require_constants();
    var { safeRe: re, t } = require_re();
    var parseOptions = require_parse_options();
    var { compareIdentifiers } = require_identifiers();
    var isPrereleaseIdentifier = (prerelease, identifier) => {
      const identifiers = identifier.split(".");
      if (identifiers.length > prerelease.length) {
        return false;
      }
      for (let i = 0; i < identifiers.length; i++) {
        if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) {
          return false;
        }
      }
      return true;
    };
    var SemVer = class _SemVer {
      constructor(version, options) {
        options = parseOptions(options);
        if (version instanceof _SemVer) {
          if (version.loose === !!options.loose && version.includePrerelease === !!options.includePrerelease) {
            return version;
          } else {
            version = version.version;
          }
        } else if (typeof version !== "string") {
          throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`);
        }
        if (version.length > MAX_LENGTH) {
          throw new TypeError(
            `version is longer than ${MAX_LENGTH} characters`
          );
        }
        debug("SemVer", version, options);
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        const m = version.trim().match(options.loose ? re[t.LOOSE] : re[t.FULL]);
        if (!m) {
          throw new TypeError(`Invalid Version: ${version}`);
        }
        this.raw = version;
        this.major = +m[1];
        this.minor = +m[2];
        this.patch = +m[3];
        if (this.major > MAX_SAFE_INTEGER || this.major < 0) {
          throw new TypeError("Invalid major version");
        }
        if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) {
          throw new TypeError("Invalid minor version");
        }
        if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) {
          throw new TypeError("Invalid patch version");
        }
        if (!m[4]) {
          this.prerelease = [];
        } else {
          this.prerelease = m[4].split(".").map((id) => {
            if (/^[0-9]+$/.test(id)) {
              const num2 = +id;
              if (num2 >= 0 && num2 < MAX_SAFE_INTEGER) {
                return num2;
              }
            }
            return id;
          });
        }
        this.build = m[5] ? m[5].split(".") : [];
        this.format();
      }
      format() {
        this.version = `${this.major}.${this.minor}.${this.patch}`;
        if (this.prerelease.length) {
          this.version += `-${this.prerelease.join(".")}`;
        }
        return this.version;
      }
      toString() {
        return this.version;
      }
      compare(other) {
        debug("SemVer.compare", this.version, this.options, other);
        if (!(other instanceof _SemVer)) {
          if (typeof other === "string" && other === this.version) {
            return 0;
          }
          other = new _SemVer(other, this.options);
        }
        if (other.version === this.version) {
          return 0;
        }
        return this.compareMain(other) || this.comparePre(other);
      }
      compareMain(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.major < other.major) {
          return -1;
        }
        if (this.major > other.major) {
          return 1;
        }
        if (this.minor < other.minor) {
          return -1;
        }
        if (this.minor > other.minor) {
          return 1;
        }
        if (this.patch < other.patch) {
          return -1;
        }
        if (this.patch > other.patch) {
          return 1;
        }
        return 0;
      }
      comparePre(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.prerelease.length && !other.prerelease.length) {
          return -1;
        } else if (!this.prerelease.length && other.prerelease.length) {
          return 1;
        } else if (!this.prerelease.length && !other.prerelease.length) {
          return 0;
        }
        let i = 0;
        do {
          const a = this.prerelease[i];
          const b = other.prerelease[i];
          debug("prerelease compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      compareBuild(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        let i = 0;
        do {
          const a = this.build[i];
          const b = other.build[i];
          debug("build compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      // preminor will bump the version up to the next minor release, and immediately
      // down to pre-release. premajor and prepatch work the same way.
      inc(release, identifier, identifierBase) {
        if (release.startsWith("pre")) {
          if (!identifier && identifierBase === false) {
            throw new Error("invalid increment argument: identifier is empty");
          }
          if (identifier) {
            const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE]);
            if (!match || match[1] !== identifier) {
              throw new Error(`invalid identifier: ${identifier}`);
            }
          }
        }
        switch (release) {
          case "premajor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor = 0;
            this.major++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "preminor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "prepatch":
            this.prerelease.length = 0;
            this.inc("patch", identifier, identifierBase);
            this.inc("pre", identifier, identifierBase);
            break;
          // If the input is a non-prerelease version, this acts the same as
          // prepatch.
          case "prerelease":
            if (this.prerelease.length === 0) {
              this.inc("patch", identifier, identifierBase);
            }
            this.inc("pre", identifier, identifierBase);
            break;
          case "release":
            if (this.prerelease.length === 0) {
              throw new Error(`version ${this.raw} is not a prerelease`);
            }
            this.prerelease.length = 0;
            break;
          case "major":
            if (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) {
              this.major++;
            }
            this.minor = 0;
            this.patch = 0;
            this.prerelease = [];
            break;
          case "minor":
            if (this.patch !== 0 || this.prerelease.length === 0) {
              this.minor++;
            }
            this.patch = 0;
            this.prerelease = [];
            break;
          case "patch":
            if (this.prerelease.length === 0) {
              this.patch++;
            }
            this.prerelease = [];
            break;
          // This probably shouldn't be used publicly.
          // 1.0.0 'pre' would become 1.0.0-0 which is the wrong direction.
          case "pre": {
            const base = Number(identifierBase) ? 1 : 0;
            if (this.prerelease.length === 0) {
              this.prerelease = [base];
            } else {
              let i = this.prerelease.length;
              while (--i >= 0) {
                if (typeof this.prerelease[i] === "number") {
                  this.prerelease[i]++;
                  i = -2;
                }
              }
              if (i === -1) {
                if (identifier === this.prerelease.join(".") && identifierBase === false) {
                  throw new Error("invalid increment argument: identifier already exists");
                }
                this.prerelease.push(base);
              }
            }
            if (identifier) {
              let prerelease = [identifier, base];
              if (identifierBase === false) {
                prerelease = [identifier];
              }
              if (isPrereleaseIdentifier(this.prerelease, identifier)) {
                const prereleaseBase = this.prerelease[identifier.split(".").length];
                if (isNaN(prereleaseBase)) {
                  this.prerelease = prerelease;
                }
              } else {
                this.prerelease = prerelease;
              }
            }
            break;
          }
          default:
            throw new Error(`invalid increment argument: ${release}`);
        }
        this.raw = this.format();
        if (this.build.length) {
          this.raw += `+${this.build.join(".")}`;
        }
        return this;
      }
    };
    module.exports = SemVer;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/parse.js
var require_parse = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/parse.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var parse = (version, options, throwErrors = false) => {
      if (version instanceof SemVer) {
        return version;
      }
      try {
        return new SemVer(version, options);
      } catch (er) {
        if (!throwErrors) {
          return null;
        }
        throw er;
      }
    };
    module.exports = parse;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/valid.js
var require_valid = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/valid.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var valid = (version, options) => {
      const v = parse(version, options);
      return v ? v.version : null;
    };
    module.exports = valid;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/clean.js
var require_clean = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/clean.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var clean2 = (version, options) => {
      const s = parse(version.trim().replace(/^[=v]+/, ""), options);
      return s ? s.version : null;
    };
    module.exports = clean2;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/inc.js
var require_inc = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/inc.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var inc = (version, release, options, identifier, identifierBase) => {
      if (typeof options === "string") {
        identifierBase = identifier;
        identifier = options;
        options = void 0;
      }
      try {
        return new SemVer(
          version instanceof SemVer ? version.version : version,
          options
        ).inc(release, identifier, identifierBase).version;
      } catch (er) {
        return null;
      }
    };
    module.exports = inc;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/diff.js
var require_diff = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/diff.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var diff = (version1, version2) => {
      const v1 = parse(version1, null, true);
      const v2 = parse(version2, null, true);
      const comparison = v1.compare(v2);
      if (comparison === 0) {
        return null;
      }
      const v1Higher = comparison > 0;
      const highVersion = v1Higher ? v1 : v2;
      const lowVersion = v1Higher ? v2 : v1;
      const highHasPre = !!highVersion.prerelease.length;
      const lowHasPre = !!lowVersion.prerelease.length;
      if (lowHasPre && !highHasPre) {
        if (!lowVersion.patch && !lowVersion.minor) {
          return "major";
        }
        if (lowVersion.compareMain(highVersion) === 0) {
          if (lowVersion.minor && !lowVersion.patch) {
            return "minor";
          }
          return "patch";
        }
      }
      const prefix = highHasPre ? "pre" : "";
      if (v1.major !== v2.major) {
        return prefix + "major";
      }
      if (v1.minor !== v2.minor) {
        return prefix + "minor";
      }
      if (v1.patch !== v2.patch) {
        return prefix + "patch";
      }
      return "prerelease";
    };
    module.exports = diff;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/major.js
var require_major = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/major.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var major = (a, loose) => new SemVer(a, loose).major;
    module.exports = major;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/minor.js
var require_minor = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/minor.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var minor = (a, loose) => new SemVer(a, loose).minor;
    module.exports = minor;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/patch.js
var require_patch = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/patch.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var patch = (a, loose) => new SemVer(a, loose).patch;
    module.exports = patch;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/prerelease.js
var require_prerelease = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/prerelease.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var prerelease = (version, options) => {
      const parsed = parse(version, options);
      return parsed && parsed.prerelease.length ? parsed.prerelease : null;
    };
    module.exports = prerelease;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare.js
var require_compare = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var compare = (a, b, loose) => new SemVer(a, loose).compare(new SemVer(b, loose));
    module.exports = compare;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rcompare.js
var require_rcompare = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rcompare.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var rcompare = (a, b, loose) => compare(b, a, loose);
    module.exports = rcompare;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-loose.js
var require_compare_loose = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-loose.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var compareLoose = (a, b) => compare(a, b, true);
    module.exports = compareLoose;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-build.js
var require_compare_build = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-build.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var compareBuild = (a, b, loose) => {
      const versionA = new SemVer(a, loose);
      const versionB = new SemVer(b, loose);
      return versionA.compare(versionB) || versionA.compareBuild(versionB);
    };
    module.exports = compareBuild;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/sort.js
var require_sort = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/sort.js"(exports, module) {
    "use strict";
    var compareBuild = require_compare_build();
    var sort = (list, loose) => list.sort((a, b) => compareBuild(a, b, loose));
    module.exports = sort;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rsort.js
var require_rsort = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rsort.js"(exports, module) {
    "use strict";
    var compareBuild = require_compare_build();
    var rsort = (list, loose) => list.sort((a, b) => compareBuild(b, a, loose));
    module.exports = rsort;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gt.js
var require_gt = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gt.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var gt2 = (a, b, loose) => compare(a, b, loose) > 0;
    module.exports = gt2;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lt.js
var require_lt = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lt.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var lt2 = (a, b, loose) => compare(a, b, loose) < 0;
    module.exports = lt2;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/eq.js
var require_eq = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/eq.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var eq2 = (a, b, loose) => compare(a, b, loose) === 0;
    module.exports = eq2;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/neq.js
var require_neq = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/neq.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var neq = (a, b, loose) => compare(a, b, loose) !== 0;
    module.exports = neq;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gte.js
var require_gte = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gte.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var gte2 = (a, b, loose) => compare(a, b, loose) >= 0;
    module.exports = gte2;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lte.js
var require_lte = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lte.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var lte2 = (a, b, loose) => compare(a, b, loose) <= 0;
    module.exports = lte2;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/cmp.js
var require_cmp = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/cmp.js"(exports, module) {
    "use strict";
    var eq2 = require_eq();
    var neq = require_neq();
    var gt2 = require_gt();
    var gte2 = require_gte();
    var lt2 = require_lt();
    var lte2 = require_lte();
    var cmp = (a, op, b, loose) => {
      switch (op) {
        case "===":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a === b;
        case "!==":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a !== b;
        case "":
        case "=":
        case "==":
          return eq2(a, b, loose);
        case "!=":
          return neq(a, b, loose);
        case ">":
          return gt2(a, b, loose);
        case ">=":
          return gte2(a, b, loose);
        case "<":
          return lt2(a, b, loose);
        case "<=":
          return lte2(a, b, loose);
        default:
          throw new TypeError(`Invalid operator: ${op}`);
      }
    };
    module.exports = cmp;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/coerce.js
var require_coerce = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/coerce.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var parse = require_parse();
    var { safeRe: re, t } = require_re();
    var coerce = (version, options) => {
      if (version instanceof SemVer) {
        return version;
      }
      if (typeof version === "number") {
        version = String(version);
      }
      if (typeof version !== "string") {
        return null;
      }
      options = options || {};
      let match = null;
      if (!options.rtl) {
        match = version.match(options.includePrerelease ? re[t.COERCEFULL] : re[t.COERCE]);
      } else {
        const coerceRtlRegex = options.includePrerelease ? re[t.COERCERTLFULL] : re[t.COERCERTL];
        let next;
        while ((next = coerceRtlRegex.exec(version)) && (!match || match.index + match[0].length !== version.length)) {
          if (!match || next.index + next[0].length !== match.index + match[0].length) {
            match = next;
          }
          coerceRtlRegex.lastIndex = next.index + next[1].length + next[2].length;
        }
        coerceRtlRegex.lastIndex = -1;
      }
      if (match === null) {
        return null;
      }
      const major = match[2];
      const minor = match[3] || "0";
      const patch = match[4] || "0";
      const prerelease = options.includePrerelease && match[5] ? `-${match[5]}` : "";
      const build = options.includePrerelease && match[6] ? `+${match[6]}` : "";
      return parse(`${major}.${minor}.${patch}${prerelease}${build}`, options);
    };
    module.exports = coerce;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/truncate.js
var require_truncate = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/truncate.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var constants = require_constants();
    var SemVer = require_semver();
    var truncate = (version, truncation, options) => {
      if (!constants.RELEASE_TYPES.includes(truncation)) {
        return null;
      }
      const clonedVersion = cloneInputVersion(version, options);
      return clonedVersion && doTruncation(clonedVersion, truncation);
    };
    var cloneInputVersion = (version, options) => {
      const versionStringToParse = version instanceof SemVer ? version.version : version;
      return parse(versionStringToParse, options);
    };
    var doTruncation = (version, truncation) => {
      if (isPrerelease(truncation)) {
        return version.version;
      }
      version.prerelease = [];
      switch (truncation) {
        case "major":
          version.minor = 0;
          version.patch = 0;
          break;
        case "minor":
          version.patch = 0;
          break;
      }
      return version.format();
    };
    var isPrerelease = (type) => {
      return type.startsWith("pre");
    };
    module.exports = truncate;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/lrucache.js
var require_lrucache = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/lrucache.js"(exports, module) {
    "use strict";
    var LRUCache = class {
      constructor() {
        this.max = 1e3;
        this.map = /* @__PURE__ */ new Map();
      }
      get(key) {
        const value = this.map.get(key);
        if (value === void 0) {
          return void 0;
        } else {
          this.map.delete(key);
          this.map.set(key, value);
          return value;
        }
      }
      delete(key) {
        return this.map.delete(key);
      }
      set(key, value) {
        const deleted = this.delete(key);
        if (!deleted && value !== void 0) {
          if (this.map.size >= this.max) {
            const firstKey = this.map.keys().next().value;
            this.delete(firstKey);
          }
          this.map.set(key, value);
        }
        return this;
      }
    };
    module.exports = LRUCache;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/trim-comparator-whitespace.js
var require_trim_comparator_whitespace = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/trim-comparator-whitespace.js"(exports, module) {
    "use strict";
    var {
      MAX_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      WHITESPACE_CHARACTERS
    } = require_constants();
    var whitespace = new Uint8Array(65536);
    for (const char of WHITESPACE_CHARACTERS) {
      whitespace[char.charCodeAt(0)] = 1;
    }
    var isWhitespace = (char) => char !== void 0 && whitespace[char.charCodeAt(0)] === 1;
    var isVersionPrefix = (char) => char === "v" || char === "=" || isWhitespace(char);
    var isDigit = (char) => char !== void 0 && char >= "0" && char <= "9";
    var isLetter = (char) => char !== void 0 && (char >= "a" && char <= "z" || char >= "A" && char <= "Z");
    var isIdentifierCharacter = (char) => isDigit(char) || isLetter(char) || char === "-";
    var isVersionStart = (char) => isDigit(char) || char === "x" || char === "X" || char === "*";
    var findDigitsEndIndex = (range, start, limit, digitRuns) => {
      if (!isDigit(range[start])) {
        return start;
      }
      if (start >= digitRuns.start && start < digitRuns.end) {
        return Math.min(start + limit, digitRuns.end);
      }
      if (start >= digitRuns.previousStart && start < digitRuns.previousEnd) {
        return Math.min(start + limit, digitRuns.previousEnd);
      }
      let end = start + 1;
      while (isDigit(range[end])) {
        end++;
      }
      digitRuns.previousStart = digitRuns.start;
      digitRuns.previousEnd = digitRuns.end;
      digitRuns.start = start;
      digitRuns.end = end;
      return Math.min(start + limit, end);
    };
    var findVersionNumberEndIndex = (range, start, loose, digitRuns) => {
      if (!loose && range[start] === "0") {
        return start + 1;
      }
      return findDigitsEndIndex(range, start, loose ? MAX_LENGTH : MAX_LENGTH + 1, digitRuns);
    };
    var findPrereleaseIdentifierEndIndex = (range, start, loose, digitRuns) => {
      const digitsEnd = findDigitsEndIndex(range, start, MAX_LENGTH, digitRuns);
      if (isLetter(range[digitsEnd]) || range[digitsEnd] === "-") {
        let end = digitsEnd + 1;
        const limit = end + MAX_SAFE_BUILD_LENGTH;
        while (end < limit && isIdentifierCharacter(range[end])) {
          end++;
        }
        return end;
      }
      return findVersionNumberEndIndex(range, start, loose, digitRuns);
    };
    var findPrereleaseEndIndex = (range, start, loose, digitRuns) => {
      const hyphen = range[start] === "-";
      if (!loose && !hyphen) {
        return start;
      }
      const identifierStart = start + (hyphen ? 1 : 0);
      let end = findPrereleaseIdentifierEndIndex(range, identifierStart, loose, digitRuns);
      if (end === identifierStart) {
        if (!loose || !hyphen) {
          return start;
        }
        end = findPrereleaseIdentifierEndIndex(range, start, loose, digitRuns);
      }
      while (range[end] === ".") {
        const next = findPrereleaseIdentifierEndIndex(range, end + 1, loose, digitRuns);
        if (next === end + 1) {
          break;
        }
        end = next;
      }
      return end;
    };
    var findBuildIdentifierEndIndex = (range, start) => {
      let end = start;
      while (end - start < MAX_SAFE_BUILD_LENGTH && isIdentifierCharacter(range[end])) {
        end++;
      }
      return end;
    };
    var findBuildEndIndex = (range, start) => {
      if (range[start] !== "+") {
        return start;
      }
      let end = findBuildIdentifierEndIndex(range, start + 1);
      if (end === start + 1) {
        return start;
      }
      while (range[end] === ".") {
        const next = findBuildIdentifierEndIndex(range, end + 1);
        if (next === end + 1) {
          break;
        }
        end = next;
      }
      return end;
    };
    var findLooseFullVersionEndIndex = (range, start, digitRuns) => {
      let end = start;
      for (let component = 0; component < 3; component++) {
        const next = findVersionNumberEndIndex(range, end, true, digitRuns);
        if (next === end) {
          return start;
        }
        end = next;
        if (component < 2) {
          if (range[end] !== ".") {
            return start;
          }
          end++;
        }
      }
      const prereleaseEnd = findPrereleaseEndIndex(range, end, true, digitRuns);
      return findBuildEndIndex(range, prereleaseEnd);
    };
    var findPartialVersionComponentEndIndex = (range, start, digitRuns) => {
      if (isDigit(range[start])) {
        return findVersionNumberEndIndex(range, start, false, digitRuns);
      }
      return isVersionStart(range[start]) ? start + 1 : start;
    };
    var findPartialVersionEndIndex = (range, start, digitRuns) => {
      let end = findPartialVersionComponentEndIndex(range, start, digitRuns);
      for (let component = 0; component < 2; component++) {
        if (range[end] !== ".") {
          return end;
        }
        const next = findPartialVersionComponentEndIndex(range, end + 1, digitRuns);
        if (next === end + 1) {
          return end;
        }
        end = next;
      }
      const prereleaseEnd = findPrereleaseEndIndex(range, end, false, digitRuns);
      return findBuildEndIndex(range, prereleaseEnd);
    };
    var findVersionEndIndex = (range, start, digitRuns) => {
      const fullVersionEnd = findLooseFullVersionEndIndex(range, start, digitRuns);
      return fullVersionEnd !== start ? fullVersionEnd : findPartialVersionEndIndex(range, start, digitRuns);
    };
    var findRemovableWhitespaceIndex = (range, matchStart) => {
      let position = matchStart;
      if (isWhitespace(range[position])) {
        position++;
      }
      if (range[position] === "<" || range[position] === ">") {
        position++;
      }
      if (range[position] === "=") {
        position++;
      }
      return isWhitespace(range[position]) ? position : -1;
    };
    var trimComparatorWhitespace = (range) => {
      let result2 = "";
      let copyFrom = 0;
      let cursor = 0;
      const digitRuns = { start: -1, end: -1, previousStart: -1, previousEnd: -1 };
      while (cursor < range.length) {
        const matchStart = cursor;
        if (range[cursor] === "<" || range[cursor] === ">") {
          cursor++;
        } else if (!isVersionPrefix(range[cursor]) && !isVersionStart(range[cursor])) {
          cursor++;
          continue;
        }
        while (cursor < range.length && isVersionPrefix(range[cursor])) {
          cursor++;
        }
        if (!isVersionStart(range[cursor])) {
          continue;
        }
        const whitespacePosition = findRemovableWhitespaceIndex(range, matchStart);
        if (whitespacePosition !== -1) {
          result2 += range.slice(copyFrom, whitespacePosition);
          copyFrom = whitespacePosition + 1;
        }
        cursor = findVersionEndIndex(range, cursor, digitRuns);
      }
      return result2 + range.slice(copyFrom);
    };
    module.exports = trimComparatorWhitespace;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/range.js
var require_range = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/range.js"(exports, module) {
    "use strict";
    var SPACE_CHARACTERS = /\s+/g;
    var Range = class _Range {
      constructor(range, options) {
        options = parseOptions(options);
        if (range instanceof _Range) {
          if (range.loose === !!options.loose && range.includePrerelease === !!options.includePrerelease) {
            return range;
          } else {
            return new _Range(range.raw, options);
          }
        }
        if (range instanceof Comparator) {
          this.raw = range.value;
          this.set = [[range]];
          this.formatted = void 0;
          return this;
        }
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        this.raw = range.trim().replace(SPACE_CHARACTERS, " ");
        this.set = this.raw.split("||").map((r) => this.parseRange(r.trim())).filter((c) => c.length);
        if (!this.set.length) {
          throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
        }
        if (this.set.length > 1) {
          const first = this.set[0];
          this.set = this.set.filter((c) => !isNullSet(c[0]));
          if (this.set.length === 0) {
            this.set = [first];
          } else if (this.set.length > 1) {
            for (const c of this.set) {
              if (c.length === 1 && isAny(c[0])) {
                this.set = [c];
                break;
              }
            }
          }
        }
        this.formatted = void 0;
      }
      get range() {
        if (this.formatted === void 0) {
          this.formatted = "";
          for (let i = 0; i < this.set.length; i++) {
            if (i > 0) {
              this.formatted += "||";
            }
            const comps = this.set[i];
            for (let k = 0; k < comps.length; k++) {
              if (k > 0) {
                this.formatted += " ";
              }
              this.formatted += comps[k].toString().trim();
            }
          }
        }
        return this.formatted;
      }
      format() {
        return this.range;
      }
      toString() {
        return this.range;
      }
      parseRange(range) {
        range = range.replace(BUILDSTRIPRE, "");
        const memoOpts = (this.options.includePrerelease && FLAG_INCLUDE_PRERELEASE) | (this.options.loose && FLAG_LOOSE);
        const memoKey = memoOpts + ":" + range;
        const cached = cache.get(memoKey);
        if (cached) {
          return cached;
        }
        const loose = this.options.loose;
        const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
        range = range.replace(hr, hyphenReplace(this.options.includePrerelease));
        debug("hyphen replace", range);
        range = trimComparatorWhitespace(range);
        debug("comparator trim", range);
        range = range.replace(re[t.TILDETRIM], tildeTrimReplace);
        debug("tilde trim", range);
        range = range.replace(re[t.CARETTRIM], caretTrimReplace);
        debug("caret trim", range);
        let rangeList = range.split(" ").map((comp) => parseComparator(comp, this.options)).join(" ").split(/\s+/).map((comp) => replaceGTE0(comp, this.options));
        if (loose) {
          rangeList = rangeList.filter((comp) => {
            debug("loose invalid filter", comp, this.options);
            return !!comp.match(re[t.COMPARATORLOOSE]);
          });
        }
        debug("range list", rangeList);
        const rangeMap = /* @__PURE__ */ new Map();
        const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
        for (const comp of comparators) {
          if (isNullSet(comp)) {
            return [comp];
          }
          rangeMap.set(comp.value, comp);
        }
        if (rangeMap.size > 1 && rangeMap.has("")) {
          rangeMap.delete("");
        }
        const result2 = [...rangeMap.values()];
        cache.set(memoKey, result2);
        return result2;
      }
      intersects(range, options) {
        if (!(range instanceof _Range)) {
          throw new TypeError("a Range is required");
        }
        return this.set.some((thisComparators) => {
          return isSatisfiable(thisComparators, options) && range.set.some((rangeComparators) => {
            return isSatisfiable(rangeComparators, options) && thisComparators.every((thisComparator) => {
              return rangeComparators.every((rangeComparator) => {
                return thisComparator.intersects(rangeComparator, options);
              });
            });
          });
        });
      }
      // if ANY of the sets match ALL of its comparators, then pass
      test(version) {
        if (!version) {
          return false;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        for (let i = 0; i < this.set.length; i++) {
          if (testSet(this.set[i], version, this.options)) {
            return true;
          }
        }
        return false;
      }
    };
    module.exports = Range;
    var LRU = require_lrucache();
    var cache = new LRU();
    var parseOptions = require_parse_options();
    var Comparator = require_comparator();
    var debug = require_debug();
    var SemVer = require_semver();
    var trimComparatorWhitespace = require_trim_comparator_whitespace();
    var {
      safeRe: re,
      src,
      t,
      tildeTrimReplace,
      caretTrimReplace
    } = require_re();
    var { FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } = require_constants();
    var BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");
    var isNullSet = (c) => c.value === "<0.0.0-0";
    var isAny = (c) => c.value === "";
    var isSatisfiable = (comparators, options) => {
      let result2 = true;
      const remainingComparators = comparators.slice();
      let testComparator = remainingComparators.pop();
      while (result2 && remainingComparators.length) {
        result2 = remainingComparators.every((otherComparator) => {
          return testComparator.intersects(otherComparator, options);
        });
        testComparator = remainingComparators.pop();
      }
      return result2;
    };
    var parseComparator = (comp, options) => {
      comp = comp.replace(re[t.BUILD], "");
      debug("comp", comp, options);
      comp = replaceCarets(comp, options);
      debug("caret", comp);
      comp = replaceTildes(comp, options);
      debug("tildes", comp);
      comp = replaceXRanges(comp, options);
      debug("xrange", comp);
      comp = replaceStars(comp, options);
      debug("stars", comp);
      return comp;
    };
    var isX = (id) => !id || id.toLowerCase() === "x" || id === "*";
    var invalidXRangeOrder = (M, m, p) => isX(M) && !isX(m) || isX(m) && p && !isX(p);
    var replaceTildes = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceTilde(c, options)).join(" ");
    };
    var replaceTilde = (comp, options) => {
      const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("tilde", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
        } else if (pr) {
          debug("replaceTilde pr", pr);
          ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
        } else {
          ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
        }
        debug("tilde return", ret);
        return ret;
      });
    };
    var replaceCarets = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceCaret(c, options)).join(" ");
    };
    var replaceCaret = (comp, options) => {
      debug("caret", comp, options);
      const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("caret", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          if (M === "0") {
            ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
          } else {
            ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
          }
        } else if (pr) {
          debug("replaceCaret pr", pr);
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p}-${pr} <${+M + 1}.0.0-0`;
          }
        } else {
          debug("no pr");
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p} <${+M + 1}.0.0-0`;
          }
        }
        debug("caret return", ret);
        return ret;
      });
    };
    var replaceXRanges = (comp, options) => {
      debug("replaceXRanges", comp, options);
      return comp.split(/\s+/).map((c) => replaceXRange(c, options)).join(" ");
    };
    var replaceXRange = (comp, options) => {
      comp = comp.trim();
      const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
      return comp.replace(r, (ret, gtlt, M, m, p, pr) => {
        debug("xRange", comp, ret, gtlt, M, m, p, pr);
        if (invalidXRangeOrder(M, m, p)) {
          return comp;
        }
        const xM = isX(M);
        const xm = xM || isX(m);
        const xp = xm || isX(p);
        const anyX = xp;
        if (gtlt === "=" && anyX) {
          gtlt = "";
        }
        pr = options.includePrerelease ? "-0" : "";
        if (xM) {
          if (gtlt === ">" || gtlt === "<") {
            ret = "<0.0.0-0";
          } else {
            ret = "*";
          }
        } else if (gtlt && anyX) {
          if (xm) {
            m = 0;
          }
          p = 0;
          if (gtlt === ">") {
            gtlt = ">=";
            if (xm) {
              M = +M + 1;
              m = 0;
              p = 0;
            } else {
              m = +m + 1;
              p = 0;
            }
          } else if (gtlt === "<=") {
            gtlt = "<";
            if (xm) {
              M = +M + 1;
            } else {
              m = +m + 1;
            }
          }
          if (gtlt === "<") {
            pr = "-0";
          }
          ret = `${gtlt + M}.${m}.${p}${pr}`;
        } else if (xm) {
          ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
        } else if (xp) {
          ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
        }
        debug("xRange return", ret);
        return ret;
      });
    };
    var replaceStars = (comp, options) => {
      debug("replaceStars", comp, options);
      return comp.trim().replace(re[t.STAR], "");
    };
    var replaceGTE0 = (comp, options) => {
      debug("replaceGTE0", comp, options);
      return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
    };
    var hyphenReplace = (incPr) => ($0, from, fM, fm, fp, fpr, fb, to, tM, tm, tp, tpr) => {
      if (isX(fM)) {
        from = "";
      } else if (isX(fm)) {
        from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
      } else if (isX(fp)) {
        from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
      } else if (fpr) {
        from = `>=${from}`;
      } else {
        from = `>=${from}${incPr ? "-0" : ""}`;
      }
      if (isX(tM)) {
        to = "";
      } else if (isX(tm)) {
        to = `<${+tM + 1}.0.0-0`;
      } else if (isX(tp)) {
        to = `<${tM}.${+tm + 1}.0-0`;
      } else if (tpr) {
        to = `<=${tM}.${tm}.${tp}-${tpr}`;
      } else if (incPr) {
        to = `<${tM}.${tm}.${+tp + 1}-0`;
      } else {
        to = `<=${to}`;
      }
      return `${from} ${to}`.trim();
    };
    var testSet = (set, version, options) => {
      for (let i = 0; i < set.length; i++) {
        if (!set[i].test(version)) {
          return false;
        }
      }
      if (version.prerelease.length && !options.includePrerelease) {
        for (let i = 0; i < set.length; i++) {
          debug(set[i].semver);
          if (set[i].semver === Comparator.ANY) {
            continue;
          }
          if (set[i].semver.prerelease.length > 0) {
            const allowed = set[i].semver;
            if (allowed.major === version.major && allowed.minor === version.minor && allowed.patch === version.patch) {
              return true;
            }
          }
        }
        return false;
      }
      return true;
    };
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/comparator.js
var require_comparator = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/comparator.js"(exports, module) {
    "use strict";
    var ANY = /* @__PURE__ */ Symbol("SemVer ANY");
    var Comparator = class _Comparator {
      static get ANY() {
        return ANY;
      }
      constructor(comp, options) {
        options = parseOptions(options);
        if (comp instanceof _Comparator) {
          if (comp.loose === !!options.loose) {
            return comp;
          } else {
            comp = comp.value;
          }
        }
        comp = comp.trim().split(/\s+/).join(" ");
        debug("comparator", comp, options);
        this.options = options;
        this.loose = !!options.loose;
        this.parse(comp);
        if (this.semver === ANY) {
          this.value = "";
        } else {
          this.value = this.operator + this.semver.version;
        }
        debug("comp", this);
      }
      parse(comp) {
        const r = this.options.loose ? re[t.COMPARATORLOOSE] : re[t.COMPARATOR];
        const m = comp.match(r);
        if (!m) {
          throw new TypeError(`Invalid comparator: ${comp}`);
        }
        this.operator = m[1] !== void 0 ? m[1] : "";
        if (this.operator === "=") {
          this.operator = "";
        }
        if (!m[2]) {
          this.semver = ANY;
        } else {
          this.semver = new SemVer(m[2], this.options.loose);
        }
      }
      toString() {
        return this.value;
      }
      test(version) {
        debug("Comparator.test", version, this.options.loose);
        if (this.semver === ANY || version === ANY) {
          return true;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        return cmp(version, this.operator, this.semver, this.options);
      }
      intersects(comp, options) {
        if (!(comp instanceof _Comparator)) {
          throw new TypeError("a Comparator is required");
        }
        if (this.operator === "") {
          if (this.value === "") {
            return true;
          }
          return new Range(comp.value, options).test(this.value);
        } else if (comp.operator === "") {
          if (comp.value === "") {
            return true;
          }
          return new Range(this.value, options).test(comp.semver);
        }
        options = parseOptions(options);
        if (options.includePrerelease && (this.value === "<0.0.0-0" || comp.value === "<0.0.0-0")) {
          return false;
        }
        if (!options.includePrerelease && (this.value.startsWith("<0.0.0") || comp.value.startsWith("<0.0.0"))) {
          return false;
        }
        if (this.operator.startsWith(">") && comp.operator.startsWith(">")) {
          return true;
        }
        if (this.operator.startsWith("<") && comp.operator.startsWith("<")) {
          return true;
        }
        if (this.semver.version === comp.semver.version && this.operator.includes("=") && comp.operator.includes("=")) {
          return true;
        }
        if (cmp(this.semver, "<", comp.semver, options) && this.operator.startsWith(">") && comp.operator.startsWith("<")) {
          return true;
        }
        if (cmp(this.semver, ">", comp.semver, options) && this.operator.startsWith("<") && comp.operator.startsWith(">")) {
          return true;
        }
        return false;
      }
    };
    module.exports = Comparator;
    var parseOptions = require_parse_options();
    var { safeRe: re, t } = require_re();
    var cmp = require_cmp();
    var debug = require_debug();
    var SemVer = require_semver();
    var Range = require_range();
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/satisfies.js
var require_satisfies = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/satisfies.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var satisfies = (version, range, options) => {
      try {
        range = new Range(range, options);
      } catch (er) {
        return false;
      }
      return range.test(version);
    };
    module.exports = satisfies;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/to-comparators.js
var require_to_comparators = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/to-comparators.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var toComparators = (range, options) => new Range(range, options).set.map((comp) => comp.map((c) => c.value).join(" ").trim().split(" "));
    module.exports = toComparators;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/max-satisfying.js
var require_max_satisfying = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/max-satisfying.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var maxSatisfying = (versions, range, options) => {
      let max = null;
      let maxSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!max || maxSV.compare(v) === -1) {
            max = v;
            maxSV = new SemVer(max, options);
          }
        }
      });
      return max;
    };
    module.exports = maxSatisfying;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-satisfying.js
var require_min_satisfying = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-satisfying.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var minSatisfying = (versions, range, options) => {
      let min = null;
      let minSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!min || minSV.compare(v) === 1) {
            min = v;
            minSV = new SemVer(min, options);
          }
        }
      });
      return min;
    };
    module.exports = minSatisfying;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-version.js
var require_min_version = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-version.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var gt2 = require_gt();
    var minVersion = (range, loose) => {
      range = new Range(range, loose);
      let minver = new SemVer("0.0.0");
      if (range.test(minver)) {
        return minver;
      }
      minver = new SemVer("0.0.0-0");
      if (range.test(minver)) {
        return minver;
      }
      minver = null;
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let setMin = null;
        comparators.forEach((comparator) => {
          const compver = new SemVer(comparator.semver.version);
          switch (comparator.operator) {
            case ">":
              if (compver.prerelease.length === 0) {
                compver.patch++;
              } else {
                compver.prerelease.push(0);
              }
              compver.raw = compver.format();
            /* fallthrough */
            case "":
            case ">=":
              if (!setMin || gt2(compver, setMin)) {
                setMin = compver;
              }
              break;
            case "<":
            case "<=":
              break;
            /* istanbul ignore next */
            default:
              throw new Error(`Unexpected operation: ${comparator.operator}`);
          }
        });
        if (setMin && (!minver || gt2(minver, setMin))) {
          minver = setMin;
        }
      }
      if (minver && range.test(minver)) {
        return minver;
      }
      return null;
    };
    module.exports = minVersion;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/valid.js
var require_valid2 = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/valid.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var validRange = (range, options) => {
      try {
        return new Range(range, options).range || "*";
      } catch (er) {
        return null;
      }
    };
    module.exports = validRange;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/outside.js
var require_outside = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/outside.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var Range = require_range();
    var satisfies = require_satisfies();
    var gt2 = require_gt();
    var lt2 = require_lt();
    var lte2 = require_lte();
    var gte2 = require_gte();
    var outside = (version, range, hilo, options) => {
      version = new SemVer(version, options);
      range = new Range(range, options);
      let gtfn, ltefn, ltfn, comp, ecomp;
      switch (hilo) {
        case ">":
          gtfn = gt2;
          ltefn = lte2;
          ltfn = lt2;
          comp = ">";
          ecomp = ">=";
          break;
        case "<":
          gtfn = lt2;
          ltefn = gte2;
          ltfn = gt2;
          comp = "<";
          ecomp = "<=";
          break;
        default:
          throw new TypeError('Must provide a hilo val of "<" or ">"');
      }
      if (satisfies(version, range, options)) {
        return false;
      }
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let high = null;
        let low = null;
        comparators.forEach((comparator) => {
          if (comparator.semver === ANY) {
            comparator = new Comparator(">=0.0.0");
          }
          high = high || comparator;
          low = low || comparator;
          if (gtfn(comparator.semver, high.semver, options)) {
            high = comparator;
          } else if (ltfn(comparator.semver, low.semver, options)) {
            low = comparator;
          }
        });
        if (high.operator === comp || high.operator === ecomp) {
          return false;
        }
        if ((!low.operator || low.operator === comp) && ltefn(version, low.semver)) {
          return false;
        } else if (low.operator === ecomp && ltfn(version, low.semver)) {
          return false;
        }
      }
      return true;
    };
    module.exports = outside;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/gtr.js
var require_gtr = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/gtr.js"(exports, module) {
    "use strict";
    var outside = require_outside();
    var gtr = (version, range, options) => outside(version, range, ">", options);
    module.exports = gtr;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/ltr.js
var require_ltr = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/ltr.js"(exports, module) {
    "use strict";
    var outside = require_outside();
    var ltr = (version, range, options) => outside(version, range, "<", options);
    module.exports = ltr;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/intersects.js
var require_intersects = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/intersects.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var intersects = (r1, r2, options) => {
      r1 = new Range(r1, options);
      r2 = new Range(r2, options);
      return r1.intersects(r2, options);
    };
    module.exports = intersects;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/simplify.js
var require_simplify = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/simplify.js"(exports, module) {
    "use strict";
    var satisfies = require_satisfies();
    var compare = require_compare();
    module.exports = (versions, range, options) => {
      const set = [];
      let first = null;
      let prev = null;
      const v = versions.sort((a, b) => compare(a, b, options));
      for (const version of v) {
        const included = satisfies(version, range, options);
        if (included) {
          prev = version;
          if (!first) {
            first = version;
          }
        } else {
          if (prev) {
            set.push([first, prev]);
          }
          prev = null;
          first = null;
        }
      }
      if (first) {
        set.push([first, null]);
      }
      const ranges = [];
      for (const [min, max] of set) {
        if (min === max) {
          ranges.push(min);
        } else if (!max && min === v[0]) {
          ranges.push("*");
        } else if (!max) {
          ranges.push(`>=${min}`);
        } else if (min === v[0]) {
          ranges.push(`<=${max}`);
        } else {
          ranges.push(`${min} - ${max}`);
        }
      }
      const simplified = ranges.join(" || ");
      const original = typeof range.raw === "string" ? range.raw : String(range);
      return simplified.length < original.length ? simplified : range;
    };
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/subset.js
var require_subset = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/subset.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var satisfies = require_satisfies();
    var compare = require_compare();
    var subset = (sub, dom, options = {}) => {
      if (sub === dom) {
        return true;
      }
      sub = new Range(sub, options);
      dom = new Range(dom, options);
      let sawNonNull = false;
      OUTER: for (const simpleSub of sub.set) {
        for (const simpleDom of dom.set) {
          const isSub = simpleSubset(simpleSub, simpleDom, options);
          sawNonNull = sawNonNull || isSub !== null;
          if (isSub) {
            continue OUTER;
          }
        }
        if (sawNonNull) {
          return false;
        }
      }
      return true;
    };
    var minimumVersionWithPreRelease = [new Comparator(">=0.0.0-0")];
    var minimumVersion = [new Comparator(">=0.0.0")];
    var simpleSubset = (sub, dom, options) => {
      if (sub === dom) {
        return true;
      }
      if (sub.length === 1 && sub[0].semver === ANY) {
        if (dom.length === 1 && dom[0].semver === ANY) {
          return true;
        } else if (options.includePrerelease) {
          sub = minimumVersionWithPreRelease;
        } else {
          sub = minimumVersion;
        }
      }
      if (dom.length === 1 && dom[0].semver === ANY) {
        if (options.includePrerelease) {
          return true;
        } else {
          dom = minimumVersion;
        }
      }
      const eqSet = /* @__PURE__ */ new Set();
      let gt2, lt2;
      for (const c of sub) {
        if (c.operator === ">" || c.operator === ">=") {
          gt2 = higherGT(gt2, c, options);
        } else if (c.operator === "<" || c.operator === "<=") {
          lt2 = lowerLT(lt2, c, options);
        } else {
          eqSet.add(c.semver);
        }
      }
      if (eqSet.size > 1) {
        return null;
      }
      let gtltComp;
      if (gt2 && lt2) {
        gtltComp = compare(gt2.semver, lt2.semver, options);
        if (gtltComp > 0) {
          return null;
        } else if (gtltComp === 0 && (gt2.operator !== ">=" || lt2.operator !== "<=")) {
          return null;
        }
      }
      for (const eq2 of eqSet) {
        if (gt2 && !satisfies(eq2, String(gt2), options)) {
          return null;
        }
        if (lt2 && !satisfies(eq2, String(lt2), options)) {
          return null;
        }
        for (const c of dom) {
          if (!satisfies(eq2, String(c), options)) {
            return false;
          }
        }
        return true;
      }
      let higher, lower;
      let hasDomLT, hasDomGT;
      let needDomLTPre = lt2 && !options.includePrerelease && lt2.semver.prerelease.length ? lt2.semver : false;
      let needDomGTPre = gt2 && !options.includePrerelease && gt2.semver.prerelease.length ? gt2.semver : false;
      if (needDomLTPre && needDomLTPre.prerelease.length === 1 && lt2.operator === "<" && needDomLTPre.prerelease[0] === 0) {
        needDomLTPre = false;
      }
      for (const c of dom) {
        hasDomGT = hasDomGT || c.operator === ">" || c.operator === ">=";
        hasDomLT = hasDomLT || c.operator === "<" || c.operator === "<=";
        if (gt2) {
          if (needDomGTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomGTPre.major && c.semver.minor === needDomGTPre.minor && c.semver.patch === needDomGTPre.patch) {
              needDomGTPre = false;
            }
          }
          if (c.operator === ">" || c.operator === ">=") {
            higher = higherGT(gt2, c, options);
            if (higher === c && higher !== gt2) {
              return false;
            }
          } else if (gt2.operator === ">=" && !c.test(gt2.semver)) {
            return false;
          }
        }
        if (lt2) {
          if (needDomLTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomLTPre.major && c.semver.minor === needDomLTPre.minor && c.semver.patch === needDomLTPre.patch) {
              needDomLTPre = false;
            }
          }
          if (c.operator === "<" || c.operator === "<=") {
            lower = lowerLT(lt2, c, options);
            if (lower === c && lower !== lt2) {
              return false;
            }
          } else if (lt2.operator === "<=" && !c.test(lt2.semver)) {
            return false;
          }
        }
        if (!c.operator && (lt2 || gt2) && gtltComp !== 0) {
          return false;
        }
      }
      if (gt2 && hasDomLT && !lt2 && gtltComp !== 0) {
        return false;
      }
      if (lt2 && hasDomGT && !gt2 && gtltComp !== 0) {
        return false;
      }
      if (needDomGTPre || needDomLTPre) {
        return false;
      }
      return true;
    };
    var higherGT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp > 0 ? a : comp < 0 ? b : b.operator === ">" && a.operator === ">=" ? b : a;
    };
    var lowerLT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp < 0 ? a : comp > 0 ? b : b.operator === "<" && a.operator === "<=" ? b : a;
    };
    module.exports = subset;
  }
});

// ../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/index.js
var require_semver2 = __commonJS({
  "../../node_modules/.pnpm/semver@7.8.6/node_modules/semver/index.js"(exports, module) {
    "use strict";
    var internalRe = require_re();
    var constants = require_constants();
    var SemVer = require_semver();
    var identifiers = require_identifiers();
    var parse = require_parse();
    var valid = require_valid();
    var clean2 = require_clean();
    var inc = require_inc();
    var diff = require_diff();
    var major = require_major();
    var minor = require_minor();
    var patch = require_patch();
    var prerelease = require_prerelease();
    var compare = require_compare();
    var rcompare = require_rcompare();
    var compareLoose = require_compare_loose();
    var compareBuild = require_compare_build();
    var sort = require_sort();
    var rsort = require_rsort();
    var gt2 = require_gt();
    var lt2 = require_lt();
    var eq2 = require_eq();
    var neq = require_neq();
    var gte2 = require_gte();
    var lte2 = require_lte();
    var cmp = require_cmp();
    var coerce = require_coerce();
    var truncate = require_truncate();
    var Comparator = require_comparator();
    var Range = require_range();
    var satisfies = require_satisfies();
    var toComparators = require_to_comparators();
    var maxSatisfying = require_max_satisfying();
    var minSatisfying = require_min_satisfying();
    var minVersion = require_min_version();
    var validRange = require_valid2();
    var outside = require_outside();
    var gtr = require_gtr();
    var ltr = require_ltr();
    var intersects = require_intersects();
    var simplifyRange = require_simplify();
    var subset = require_subset();
    module.exports = {
      parse,
      valid,
      clean: clean2,
      inc,
      diff,
      major,
      minor,
      patch,
      prerelease,
      compare,
      rcompare,
      compareLoose,
      compareBuild,
      sort,
      rsort,
      gt: gt2,
      lt: lt2,
      eq: eq2,
      neq,
      gte: gte2,
      lte: lte2,
      cmp,
      coerce,
      truncate,
      Comparator,
      Range,
      satisfies,
      toComparators,
      maxSatisfying,
      minSatisfying,
      minVersion,
      validRange,
      outside,
      gtr,
      ltr,
      intersects,
      simplifyRange,
      subset,
      SemVer,
      re: internalRe.re,
      src: internalRe.src,
      tokens: internalRe.t,
      SEMVER_SPEC_VERSION: constants.SEMVER_SPEC_VERSION,
      RELEASE_TYPES: constants.RELEASE_TYPES,
      compareIdentifiers: identifiers.compareIdentifiers,
      rcompareIdentifiers: identifiers.rcompareIdentifiers
    };
  }
});

// ../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/err-helpers.js
var require_err_helpers = __commonJS({
  "../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/err-helpers.js"(exports, module) {
    "use strict";
    var isErrorLike = (err) => {
      return err && typeof err.message === "string";
    };
    var getErrorCause = (err) => {
      if (!err) return;
      const cause = err.cause;
      if (typeof cause === "function") {
        const causeResult = err.cause();
        return isErrorLike(causeResult) ? causeResult : void 0;
      } else {
        return isErrorLike(cause) ? cause : void 0;
      }
    };
    var _stackWithCauses = (err, seen) => {
      if (!isErrorLike(err)) return "";
      const stack = err.stack || "";
      if (seen.has(err)) {
        return stack + "\ncauses have become circular...";
      }
      const cause = getErrorCause(err);
      if (cause) {
        seen.add(err);
        return stack + "\ncaused by: " + _stackWithCauses(cause, seen);
      } else {
        return stack;
      }
    };
    var stackWithCauses = (err) => _stackWithCauses(err, /* @__PURE__ */ new Set());
    var _messageWithCauses = (err, seen, skip) => {
      if (!isErrorLike(err)) return "";
      const message = skip ? "" : err.message || "";
      if (seen.has(err)) {
        return message + ": ...";
      }
      const cause = getErrorCause(err);
      if (cause) {
        seen.add(err);
        const skipIfVErrorStyleCause = typeof err.cause === "function";
        return message + (skipIfVErrorStyleCause ? "" : ": ") + _messageWithCauses(cause, seen, skipIfVErrorStyleCause);
      } else {
        return message;
      }
    };
    var messageWithCauses = (err) => _messageWithCauses(err, /* @__PURE__ */ new Set());
    module.exports = {
      isErrorLike,
      getErrorCause,
      stackWithCauses,
      messageWithCauses
    };
  }
});

// ../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/err-proto.js
var require_err_proto = __commonJS({
  "../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/err-proto.js"(exports, module) {
    "use strict";
    var seen = /* @__PURE__ */ Symbol("circular-ref-tag");
    var rawSymbol = /* @__PURE__ */ Symbol("pino-raw-err-ref");
    var pinoErrProto = Object.create({}, {
      type: {
        enumerable: true,
        writable: true,
        value: void 0
      },
      message: {
        enumerable: true,
        writable: true,
        value: void 0
      },
      stack: {
        enumerable: true,
        writable: true,
        value: void 0
      },
      aggregateErrors: {
        enumerable: true,
        writable: true,
        value: void 0
      },
      raw: {
        enumerable: false,
        get: function() {
          return this[rawSymbol];
        },
        set: function(val) {
          this[rawSymbol] = val;
        }
      }
    });
    Object.defineProperty(pinoErrProto, rawSymbol, {
      writable: true,
      value: {}
    });
    module.exports = {
      pinoErrProto,
      pinoErrorSymbols: {
        seen,
        rawSymbol
      }
    };
  }
});

// ../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/err.js
var require_err = __commonJS({
  "../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/err.js"(exports, module) {
    "use strict";
    module.exports = errSerializer;
    var { messageWithCauses, stackWithCauses, isErrorLike } = require_err_helpers();
    var { pinoErrProto, pinoErrorSymbols } = require_err_proto();
    var { seen } = pinoErrorSymbols;
    var { toString } = Object.prototype;
    function errSerializer(err) {
      if (!isErrorLike(err)) {
        return err;
      }
      err[seen] = void 0;
      const _err = Object.create(pinoErrProto);
      _err.type = toString.call(err.constructor) === "[object Function]" ? err.constructor.name : err.name;
      _err.message = messageWithCauses(err);
      _err.stack = stackWithCauses(err);
      if (Array.isArray(err.errors)) {
        _err.aggregateErrors = err.errors.map((err2) => errSerializer(err2));
      }
      for (const key in err) {
        if (_err[key] === void 0) {
          const val = err[key];
          if (isErrorLike(val)) {
            if (key !== "cause" && !Object.prototype.hasOwnProperty.call(val, seen)) {
              _err[key] = errSerializer(val);
            }
          } else {
            _err[key] = val;
          }
        }
      }
      delete err[seen];
      _err.raw = err;
      return _err;
    }
  }
});

// ../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/err-with-cause.js
var require_err_with_cause = __commonJS({
  "../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/err-with-cause.js"(exports, module) {
    "use strict";
    module.exports = errWithCauseSerializer;
    var { isErrorLike } = require_err_helpers();
    var { pinoErrProto, pinoErrorSymbols } = require_err_proto();
    var { seen } = pinoErrorSymbols;
    var { toString } = Object.prototype;
    function errWithCauseSerializer(err) {
      if (!isErrorLike(err)) {
        return err;
      }
      err[seen] = void 0;
      const _err = Object.create(pinoErrProto);
      _err.type = toString.call(err.constructor) === "[object Function]" ? err.constructor.name : err.name;
      _err.message = err.message;
      _err.stack = err.stack;
      if (Array.isArray(err.errors)) {
        _err.aggregateErrors = err.errors.map((err2) => errWithCauseSerializer(err2));
      }
      if (isErrorLike(err.cause) && !Object.prototype.hasOwnProperty.call(err.cause, seen)) {
        _err.cause = errWithCauseSerializer(err.cause);
      }
      for (const key in err) {
        if (_err[key] === void 0) {
          const val = err[key];
          if (isErrorLike(val)) {
            if (!Object.prototype.hasOwnProperty.call(val, seen)) {
              _err[key] = errWithCauseSerializer(val);
            }
          } else {
            _err[key] = val;
          }
        }
      }
      delete err[seen];
      _err.raw = err;
      return _err;
    }
  }
});

// ../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/req.js
var require_req = __commonJS({
  "../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/req.js"(exports, module) {
    "use strict";
    module.exports = {
      mapHttpRequest,
      reqSerializer
    };
    var rawSymbol = /* @__PURE__ */ Symbol("pino-raw-req-ref");
    var pinoReqProto = Object.create({}, {
      id: {
        enumerable: true,
        writable: true,
        value: ""
      },
      method: {
        enumerable: true,
        writable: true,
        value: ""
      },
      url: {
        enumerable: true,
        writable: true,
        value: ""
      },
      query: {
        enumerable: true,
        writable: true,
        value: ""
      },
      params: {
        enumerable: true,
        writable: true,
        value: ""
      },
      headers: {
        enumerable: true,
        writable: true,
        value: {}
      },
      remoteAddress: {
        enumerable: true,
        writable: true,
        value: ""
      },
      remotePort: {
        enumerable: true,
        writable: true,
        value: ""
      },
      raw: {
        enumerable: false,
        get: function() {
          return this[rawSymbol];
        },
        set: function(val) {
          this[rawSymbol] = val;
        }
      }
    });
    Object.defineProperty(pinoReqProto, rawSymbol, {
      writable: true,
      value: {}
    });
    function reqSerializer(req) {
      const connection = req.info || req.socket;
      const _req = Object.create(pinoReqProto);
      _req.id = typeof req.id === "function" ? req.id() : req.id || (req.info ? req.info.id : void 0);
      _req.method = req.method;
      if (req.originalUrl) {
        _req.url = req.originalUrl;
      } else {
        const path = req.path;
        _req.url = typeof path === "string" ? path : req.url ? req.url.path || req.url : void 0;
      }
      if (req.query) {
        _req.query = req.query;
      }
      if (req.params) {
        _req.params = req.params;
      }
      _req.headers = req.headers;
      _req.remoteAddress = connection && connection.remoteAddress;
      _req.remotePort = connection && connection.remotePort;
      _req.raw = req.raw || req;
      return _req;
    }
    function mapHttpRequest(req) {
      return {
        req: reqSerializer(req)
      };
    }
  }
});

// ../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/res.js
var require_res = __commonJS({
  "../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/lib/res.js"(exports, module) {
    "use strict";
    module.exports = {
      mapHttpResponse,
      resSerializer
    };
    var rawSymbol = /* @__PURE__ */ Symbol("pino-raw-res-ref");
    var pinoResProto = Object.create({}, {
      statusCode: {
        enumerable: true,
        writable: true,
        value: 0
      },
      headers: {
        enumerable: true,
        writable: true,
        value: ""
      },
      raw: {
        enumerable: false,
        get: function() {
          return this[rawSymbol];
        },
        set: function(val) {
          this[rawSymbol] = val;
        }
      }
    });
    Object.defineProperty(pinoResProto, rawSymbol, {
      writable: true,
      value: {}
    });
    function resSerializer(res) {
      const _res = Object.create(pinoResProto);
      _res.statusCode = res.headersSent ? res.statusCode : null;
      _res.headers = res.getHeaders ? res.getHeaders() : res._headers;
      _res.raw = res;
      return _res;
    }
    function mapHttpResponse(res) {
      return {
        res: resSerializer(res)
      };
    }
  }
});

// ../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/index.js
var require_pino_std_serializers = __commonJS({
  "../../node_modules/.pnpm/pino-std-serializers@7.1.0/node_modules/pino-std-serializers/index.js"(exports, module) {
    "use strict";
    var errSerializer = require_err();
    var errWithCauseSerializer = require_err_with_cause();
    var reqSerializers = require_req();
    var resSerializers = require_res();
    module.exports = {
      err: errSerializer,
      errWithCause: errWithCauseSerializer,
      mapHttpRequest: reqSerializers.mapHttpRequest,
      mapHttpResponse: resSerializers.mapHttpResponse,
      req: reqSerializers.reqSerializer,
      res: resSerializers.resSerializer,
      wrapErrorSerializer: function wrapErrorSerializer(customSerializer) {
        if (customSerializer === errSerializer) return customSerializer;
        return function wrapErrSerializer(err) {
          return customSerializer(errSerializer(err));
        };
      },
      wrapRequestSerializer: function wrapRequestSerializer(customSerializer) {
        if (customSerializer === reqSerializers.reqSerializer) return customSerializer;
        return function wrappedReqSerializer(req) {
          return customSerializer(reqSerializers.reqSerializer(req));
        };
      },
      wrapResponseSerializer: function wrapResponseSerializer(customSerializer) {
        if (customSerializer === resSerializers.resSerializer) return customSerializer;
        return function wrappedResSerializer(res) {
          return customSerializer(resSerializers.resSerializer(res));
        };
      }
    };
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/caller.js
var require_caller = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/caller.js"(exports, module) {
    "use strict";
    var util = __require("node:util");
    var getCallSites = util.getCallSites ?? util.getCallSite;
    function noOpPrepareStackTrace(_, stack) {
      return stack;
    }
    module.exports = function getCallers() {
      if (getCallSites) {
        return getCallSites().slice(2).map((callSite) => callSite.scriptName);
      }
      const originalPrepare = Error.prepareStackTrace;
      Error.prepareStackTrace = noOpPrepareStackTrace;
      const stack = new Error().stack;
      Error.prepareStackTrace = originalPrepare;
      if (!Array.isArray(stack)) {
        return void 0;
      }
      const entries = stack.slice(2);
      const fileNames = [];
      for (const entry of entries) {
        if (!entry) {
          continue;
        }
        fileNames.push(entry.getFileName());
      }
      return fileNames;
    };
  }
});

// ../../node_modules/.pnpm/@pinojs+redact@0.4.0/node_modules/@pinojs/redact/index.js
var require_redact = __commonJS({
  "../../node_modules/.pnpm/@pinojs+redact@0.4.0/node_modules/@pinojs/redact/index.js"(exports, module) {
    "use strict";
    function deepClone(obj2) {
      if (obj2 === null || typeof obj2 !== "object") {
        return obj2;
      }
      if (obj2 instanceof Date) {
        return new Date(obj2.getTime());
      }
      if (obj2 instanceof Array) {
        const cloned = [];
        for (let i = 0; i < obj2.length; i++) {
          cloned[i] = deepClone(obj2[i]);
        }
        return cloned;
      }
      if (typeof obj2 === "object") {
        const cloned = Object.create(Object.getPrototypeOf(obj2));
        for (const key in obj2) {
          if (Object.prototype.hasOwnProperty.call(obj2, key)) {
            cloned[key] = deepClone(obj2[key]);
          }
        }
        return cloned;
      }
      return obj2;
    }
    function parsePath(path) {
      const parts = [];
      let current = "";
      let inBrackets = false;
      let inQuotes = false;
      let quoteChar = "";
      for (let i = 0; i < path.length; i++) {
        const char = path[i];
        if (!inBrackets && char === ".") {
          if (current) {
            parts.push(current);
            current = "";
          }
        } else if (char === "[") {
          if (current) {
            parts.push(current);
            current = "";
          }
          inBrackets = true;
        } else if (char === "]" && inBrackets) {
          parts.push(current);
          current = "";
          inBrackets = false;
          inQuotes = false;
        } else if ((char === '"' || char === "'") && inBrackets) {
          if (!inQuotes) {
            inQuotes = true;
            quoteChar = char;
          } else if (char === quoteChar) {
            inQuotes = false;
            quoteChar = "";
          } else {
            current += char;
          }
        } else {
          current += char;
        }
      }
      if (current) {
        parts.push(current);
      }
      return parts;
    }
    function setValue(obj2, parts, value) {
      let current = obj2;
      for (let i = 0; i < parts.length - 1; i++) {
        const key = parts[i];
        if (typeof current !== "object" || current === null || !(key in current)) {
          return false;
        }
        if (typeof current[key] !== "object" || current[key] === null) {
          return false;
        }
        current = current[key];
      }
      const lastKey = parts[parts.length - 1];
      if (lastKey === "*") {
        if (Array.isArray(current)) {
          for (let i = 0; i < current.length; i++) {
            current[i] = value;
          }
        } else if (typeof current === "object" && current !== null) {
          for (const key in current) {
            if (Object.prototype.hasOwnProperty.call(current, key)) {
              current[key] = value;
            }
          }
        }
      } else {
        if (typeof current === "object" && current !== null && lastKey in current && Object.prototype.hasOwnProperty.call(current, lastKey)) {
          current[lastKey] = value;
        }
      }
      return true;
    }
    function removeKey(obj2, parts) {
      let current = obj2;
      for (let i = 0; i < parts.length - 1; i++) {
        const key = parts[i];
        if (typeof current !== "object" || current === null || !(key in current)) {
          return false;
        }
        if (typeof current[key] !== "object" || current[key] === null) {
          return false;
        }
        current = current[key];
      }
      const lastKey = parts[parts.length - 1];
      if (lastKey === "*") {
        if (Array.isArray(current)) {
          for (let i = 0; i < current.length; i++) {
            current[i] = void 0;
          }
        } else if (typeof current === "object" && current !== null) {
          for (const key in current) {
            if (Object.prototype.hasOwnProperty.call(current, key)) {
              delete current[key];
            }
          }
        }
      } else {
        if (typeof current === "object" && current !== null && lastKey in current && Object.prototype.hasOwnProperty.call(current, lastKey)) {
          delete current[lastKey];
        }
      }
      return true;
    }
    var PATH_NOT_FOUND = /* @__PURE__ */ Symbol("PATH_NOT_FOUND");
    function getValueIfExists(obj2, parts) {
      let current = obj2;
      for (const part of parts) {
        if (current === null || current === void 0) {
          return PATH_NOT_FOUND;
        }
        if (typeof current !== "object" || current === null) {
          return PATH_NOT_FOUND;
        }
        if (!(part in current)) {
          return PATH_NOT_FOUND;
        }
        current = current[part];
      }
      return current;
    }
    function getValue(obj2, parts) {
      let current = obj2;
      for (const part of parts) {
        if (current === null || current === void 0) {
          return void 0;
        }
        if (typeof current !== "object" || current === null) {
          return void 0;
        }
        current = current[part];
      }
      return current;
    }
    function redactPaths(obj2, paths, censor, remove = false) {
      for (const path of paths) {
        const parts = parsePath(path);
        if (parts.includes("*")) {
          redactWildcardPath(obj2, parts, censor, path, remove);
        } else {
          if (remove) {
            removeKey(obj2, parts);
          } else {
            const value = getValueIfExists(obj2, parts);
            if (value === PATH_NOT_FOUND) {
              continue;
            }
            const actualCensor = typeof censor === "function" ? censor(value, parts) : censor;
            setValue(obj2, parts, actualCensor);
          }
        }
      }
    }
    function redactWildcardPath(obj2, parts, censor, originalPath, remove = false) {
      const wildcardIndex = parts.indexOf("*");
      if (wildcardIndex === parts.length - 1) {
        const parentParts = parts.slice(0, -1);
        let current = obj2;
        for (const part of parentParts) {
          if (current === null || current === void 0) return;
          if (typeof current !== "object" || current === null) return;
          current = current[part];
        }
        if (Array.isArray(current)) {
          if (remove) {
            for (let i = 0; i < current.length; i++) {
              current[i] = void 0;
            }
          } else {
            for (let i = 0; i < current.length; i++) {
              const indexPath = [...parentParts, i.toString()];
              const actualCensor = typeof censor === "function" ? censor(current[i], indexPath) : censor;
              current[i] = actualCensor;
            }
          }
        } else if (typeof current === "object" && current !== null) {
          if (remove) {
            const keysToDelete = [];
            for (const key in current) {
              if (Object.prototype.hasOwnProperty.call(current, key)) {
                keysToDelete.push(key);
              }
            }
            for (const key of keysToDelete) {
              delete current[key];
            }
          } else {
            for (const key in current) {
              const keyPath = [...parentParts, key];
              const actualCensor = typeof censor === "function" ? censor(current[key], keyPath) : censor;
              current[key] = actualCensor;
            }
          }
        }
      } else {
        redactIntermediateWildcard(obj2, parts, censor, wildcardIndex, originalPath, remove);
      }
    }
    function redactIntermediateWildcard(obj2, parts, censor, wildcardIndex, originalPath, remove = false) {
      const beforeWildcard = parts.slice(0, wildcardIndex);
      const afterWildcard = parts.slice(wildcardIndex + 1);
      const pathArray = [];
      function traverse(current, pathLength) {
        if (pathLength === beforeWildcard.length) {
          if (Array.isArray(current)) {
            for (let i = 0; i < current.length; i++) {
              pathArray[pathLength] = i.toString();
              traverse(current[i], pathLength + 1);
            }
          } else if (typeof current === "object" && current !== null) {
            for (const key in current) {
              pathArray[pathLength] = key;
              traverse(current[key], pathLength + 1);
            }
          }
        } else if (pathLength < beforeWildcard.length) {
          const nextKey = beforeWildcard[pathLength];
          if (current && typeof current === "object" && current !== null && nextKey in current) {
            pathArray[pathLength] = nextKey;
            traverse(current[nextKey], pathLength + 1);
          }
        } else {
          if (afterWildcard.includes("*")) {
            const wrappedCensor = typeof censor === "function" ? (value, path) => {
              const fullPath = [...pathArray.slice(0, pathLength), ...path];
              return censor(value, fullPath);
            } : censor;
            redactWildcardPath(current, afterWildcard, wrappedCensor, originalPath, remove);
          } else {
            if (remove) {
              removeKey(current, afterWildcard);
            } else {
              const actualCensor = typeof censor === "function" ? censor(getValue(current, afterWildcard), [...pathArray.slice(0, pathLength), ...afterWildcard]) : censor;
              setValue(current, afterWildcard, actualCensor);
            }
          }
        }
      }
      if (beforeWildcard.length === 0) {
        traverse(obj2, 0);
      } else {
        let current = obj2;
        for (let i = 0; i < beforeWildcard.length; i++) {
          const part = beforeWildcard[i];
          if (current === null || current === void 0) return;
          if (typeof current !== "object" || current === null) return;
          current = current[part];
          pathArray[i] = part;
        }
        if (current !== null && current !== void 0) {
          traverse(current, beforeWildcard.length);
        }
      }
    }
    function buildPathStructure(pathsToClone) {
      if (pathsToClone.length === 0) {
        return null;
      }
      const pathStructure = /* @__PURE__ */ new Map();
      for (const path of pathsToClone) {
        const parts = parsePath(path);
        let current = pathStructure;
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          if (!current.has(part)) {
            current.set(part, /* @__PURE__ */ new Map());
          }
          current = current.get(part);
        }
      }
      return pathStructure;
    }
    function selectiveClone(obj2, pathStructure) {
      if (!pathStructure) {
        return obj2;
      }
      function cloneSelectively(source, pathMap, depth = 0) {
        if (!pathMap || pathMap.size === 0) {
          return source;
        }
        if (source === null || typeof source !== "object") {
          return source;
        }
        if (source instanceof Date) {
          return new Date(source.getTime());
        }
        if (Array.isArray(source)) {
          const cloned2 = [];
          for (let i = 0; i < source.length; i++) {
            const indexStr = i.toString();
            if (pathMap.has(indexStr) || pathMap.has("*")) {
              cloned2[i] = cloneSelectively(source[i], pathMap.get(indexStr) || pathMap.get("*"));
            } else {
              cloned2[i] = source[i];
            }
          }
          return cloned2;
        }
        const cloned = Object.create(Object.getPrototypeOf(source));
        for (const key in source) {
          if (Object.prototype.hasOwnProperty.call(source, key)) {
            if (pathMap.has(key) || pathMap.has("*")) {
              cloned[key] = cloneSelectively(source[key], pathMap.get(key) || pathMap.get("*"));
            } else {
              cloned[key] = source[key];
            }
          }
        }
        return cloned;
      }
      return cloneSelectively(obj2, pathStructure);
    }
    function validatePath(path) {
      if (typeof path !== "string") {
        throw new Error("Paths must be (non-empty) strings");
      }
      if (path === "") {
        throw new Error("Invalid redaction path ()");
      }
      if (path.includes("..")) {
        throw new Error(`Invalid redaction path (${path})`);
      }
      if (path.includes(",")) {
        throw new Error(`Invalid redaction path (${path})`);
      }
      let bracketCount = 0;
      let inQuotes = false;
      let quoteChar = "";
      for (let i = 0; i < path.length; i++) {
        const char = path[i];
        if ((char === '"' || char === "'") && bracketCount > 0) {
          if (!inQuotes) {
            inQuotes = true;
            quoteChar = char;
          } else if (char === quoteChar) {
            inQuotes = false;
            quoteChar = "";
          }
        } else if (char === "[" && !inQuotes) {
          bracketCount++;
        } else if (char === "]" && !inQuotes) {
          bracketCount--;
          if (bracketCount < 0) {
            throw new Error(`Invalid redaction path (${path})`);
          }
        }
      }
      if (bracketCount !== 0) {
        throw new Error(`Invalid redaction path (${path})`);
      }
    }
    function validatePaths(paths) {
      if (!Array.isArray(paths)) {
        throw new TypeError("paths must be an array");
      }
      for (const path of paths) {
        validatePath(path);
      }
    }
    function slowRedact(options = {}) {
      const {
        paths = [],
        censor = "[REDACTED]",
        serialize = JSON.stringify,
        strict = true,
        remove = false
      } = options;
      validatePaths(paths);
      const pathStructure = buildPathStructure(paths);
      return function redact(obj2) {
        if (strict && (obj2 === null || typeof obj2 !== "object")) {
          if (obj2 === null || obj2 === void 0) {
            return serialize ? serialize(obj2) : obj2;
          }
          if (typeof obj2 !== "object") {
            return serialize ? serialize(obj2) : obj2;
          }
        }
        const cloned = selectiveClone(obj2, pathStructure);
        const original = obj2;
        let actualCensor = censor;
        if (typeof censor === "function") {
          actualCensor = censor;
        }
        redactPaths(cloned, paths, actualCensor, remove);
        if (serialize === false) {
          cloned.restore = function() {
            return deepClone(original);
          };
          return cloned;
        }
        if (typeof serialize === "function") {
          return serialize(cloned);
        }
        return JSON.stringify(cloned);
      };
    }
    module.exports = slowRedact;
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/symbols.js
var require_symbols = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/symbols.js"(exports, module) {
    "use strict";
    var setLevelSym = /* @__PURE__ */ Symbol("pino.setLevel");
    var getLevelSym = /* @__PURE__ */ Symbol("pino.getLevel");
    var levelValSym = /* @__PURE__ */ Symbol("pino.levelVal");
    var levelCompSym = /* @__PURE__ */ Symbol("pino.levelComp");
    var useLevelLabelsSym = /* @__PURE__ */ Symbol("pino.useLevelLabels");
    var useOnlyCustomLevelsSym = /* @__PURE__ */ Symbol("pino.useOnlyCustomLevels");
    var mixinSym = /* @__PURE__ */ Symbol("pino.mixin");
    var lsCacheSym = /* @__PURE__ */ Symbol("pino.lsCache");
    var chindingsSym = /* @__PURE__ */ Symbol("pino.chindings");
    var asJsonSym = /* @__PURE__ */ Symbol("pino.asJson");
    var writeSym = /* @__PURE__ */ Symbol("pino.write");
    var redactFmtSym = /* @__PURE__ */ Symbol("pino.redactFmt");
    var timeSym = /* @__PURE__ */ Symbol("pino.time");
    var timeSliceIndexSym = /* @__PURE__ */ Symbol("pino.timeSliceIndex");
    var streamSym = /* @__PURE__ */ Symbol("pino.stream");
    var stringifySym = /* @__PURE__ */ Symbol("pino.stringify");
    var stringifySafeSym = /* @__PURE__ */ Symbol("pino.stringifySafe");
    var stringifiersSym = /* @__PURE__ */ Symbol("pino.stringifiers");
    var endSym = /* @__PURE__ */ Symbol("pino.end");
    var formatOptsSym = /* @__PURE__ */ Symbol("pino.formatOpts");
    var messageKeySym = /* @__PURE__ */ Symbol("pino.messageKey");
    var errorKeySym = /* @__PURE__ */ Symbol("pino.errorKey");
    var nestedKeySym = /* @__PURE__ */ Symbol("pino.nestedKey");
    var nestedKeyStrSym = /* @__PURE__ */ Symbol("pino.nestedKeyStr");
    var mixinMergeStrategySym = /* @__PURE__ */ Symbol("pino.mixinMergeStrategy");
    var msgPrefixSym = /* @__PURE__ */ Symbol("pino.msgPrefix");
    var wildcardFirstSym = /* @__PURE__ */ Symbol("pino.wildcardFirst");
    var serializersSym = /* @__PURE__ */ Symbol.for("pino.serializers");
    var formattersSym = /* @__PURE__ */ Symbol.for("pino.formatters");
    var hooksSym = /* @__PURE__ */ Symbol.for("pino.hooks");
    var needsMetadataGsym = /* @__PURE__ */ Symbol.for("pino.metadata");
    var transportUsesMultistreamSym = /* @__PURE__ */ Symbol.for("pino.transport.usesMultistream");
    module.exports = {
      setLevelSym,
      getLevelSym,
      levelValSym,
      levelCompSym,
      useLevelLabelsSym,
      mixinSym,
      lsCacheSym,
      chindingsSym,
      asJsonSym,
      writeSym,
      serializersSym,
      redactFmtSym,
      timeSym,
      timeSliceIndexSym,
      streamSym,
      stringifySym,
      stringifySafeSym,
      stringifiersSym,
      endSym,
      formatOptsSym,
      messageKeySym,
      errorKeySym,
      nestedKeySym,
      wildcardFirstSym,
      needsMetadataGsym,
      useOnlyCustomLevelsSym,
      formattersSym,
      hooksSym,
      nestedKeyStrSym,
      mixinMergeStrategySym,
      msgPrefixSym,
      transportUsesMultistreamSym
    };
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/redaction.js
var require_redaction = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/redaction.js"(exports, module) {
    "use strict";
    var Redact = require_redact();
    var { redactFmtSym, wildcardFirstSym } = require_symbols();
    var rx = /[^.[\]]+|\[([^[\]]*?)\]/g;
    var CENSOR = "[Redacted]";
    var strict = false;
    function redaction(opts, serialize) {
      const { paths, censor, remove } = handle(opts);
      const shape = paths.reduce((o, str2) => {
        rx.lastIndex = 0;
        const first = rx.exec(str2);
        const next = rx.exec(str2);
        let ns = first[1] !== void 0 ? first[1].replace(/^(?:"|'|`)(.*)(?:"|'|`)$/, "$1") : first[0];
        if (ns === "*") {
          ns = wildcardFirstSym;
        }
        if (next === null) {
          o[ns] = null;
          return o;
        }
        if (o[ns] === null) {
          return o;
        }
        const { index: index2 } = next;
        const nextPath = `${str2.substr(index2, str2.length - 1)}`;
        o[ns] = o[ns] || [];
        if (ns !== wildcardFirstSym && o[ns].length === 0) {
          o[ns].push(...o[wildcardFirstSym] || []);
        }
        if (ns === wildcardFirstSym) {
          Object.keys(o).forEach(function(k) {
            if (o[k]) {
              o[k].push(nextPath);
            }
          });
        }
        o[ns].push(nextPath);
        return o;
      }, /* @__PURE__ */ Object.create(null));
      const result2 = Object.assign(/* @__PURE__ */ Object.create(null), {
        [redactFmtSym]: Redact({ paths, censor, serialize, strict, remove })
      });
      const topCensor = (...args) => {
        return typeof censor === "function" ? serialize(censor(...args)) : serialize(censor);
      };
      return [...Object.keys(shape), ...Object.getOwnPropertySymbols(shape)].reduce((o, k) => {
        if (shape[k] === null) {
          o[k] = (value) => topCensor(value, [k]);
        } else {
          const wrappedCensor = typeof censor === "function" ? (value, path) => {
            return censor(value, [k, ...path]);
          } : censor;
          o[k] = Redact({
            paths: shape[k],
            censor: wrappedCensor,
            serialize,
            strict,
            remove
          });
        }
        return o;
      }, result2);
    }
    function handle(opts) {
      if (Array.isArray(opts)) {
        opts = { paths: opts, censor: CENSOR };
        return opts;
      }
      let { paths, censor = CENSOR, remove } = opts;
      if (Array.isArray(paths) === false) {
        throw Error("pino \u2013 redact must contain an array of strings");
      }
      if (remove === true) censor = void 0;
      return { paths, censor, remove };
    }
    module.exports = redaction;
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/time.js
var require_time = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/time.js"(exports, module) {
    "use strict";
    var nullTime = () => "";
    var epochTime = () => `,"time":${Date.now()}`;
    var unixTime = () => `,"time":${Math.round(Date.now() / 1e3)}`;
    var isoTime = () => `,"time":"${new Date(Date.now()).toISOString()}"`;
    var NS_PER_MS = 1000000n;
    var NS_PER_SEC = 1000000000n;
    var startWallTimeNs = BigInt(Date.now()) * NS_PER_MS;
    var startHrTime = process.hrtime.bigint();
    var isoTimeNano = () => {
      const elapsedNs = process.hrtime.bigint() - startHrTime;
      const currentTimeNs = startWallTimeNs + elapsedNs;
      const secondsSinceEpoch = currentTimeNs / NS_PER_SEC;
      const nanosWithinSecond = currentTimeNs % NS_PER_SEC;
      const msSinceEpoch = Number(secondsSinceEpoch * 1000n + nanosWithinSecond / 1000000n);
      const date = new Date(msSinceEpoch);
      const year = date.getUTCFullYear();
      const month = (date.getUTCMonth() + 1).toString().padStart(2, "0");
      const day = date.getUTCDate().toString().padStart(2, "0");
      const hours = date.getUTCHours().toString().padStart(2, "0");
      const minutes = date.getUTCMinutes().toString().padStart(2, "0");
      const seconds = date.getUTCSeconds().toString().padStart(2, "0");
      return `,"time":"${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${nanosWithinSecond.toString().padStart(9, "0")}Z"`;
    };
    module.exports = { nullTime, epochTime, unixTime, isoTime, isoTimeNano };
  }
});

// ../../node_modules/.pnpm/quick-format-unescaped@4.0.4/node_modules/quick-format-unescaped/index.js
var require_quick_format_unescaped = __commonJS({
  "../../node_modules/.pnpm/quick-format-unescaped@4.0.4/node_modules/quick-format-unescaped/index.js"(exports, module) {
    "use strict";
    function tryStringify(o) {
      try {
        return JSON.stringify(o);
      } catch (e) {
        return '"[Circular]"';
      }
    }
    module.exports = format;
    function format(f, args, opts) {
      var ss = opts && opts.stringify || tryStringify;
      var offset = 1;
      if (typeof f === "object" && f !== null) {
        var len = args.length + offset;
        if (len === 1) return f;
        var objects = new Array(len);
        objects[0] = ss(f);
        for (var index2 = 1; index2 < len; index2++) {
          objects[index2] = ss(args[index2]);
        }
        return objects.join(" ");
      }
      if (typeof f !== "string") {
        return f;
      }
      var argLen = args.length;
      if (argLen === 0) return f;
      var str2 = "";
      var a = 1 - offset;
      var lastPos = -1;
      var flen = f && f.length || 0;
      for (var i = 0; i < flen; ) {
        if (f.charCodeAt(i) === 37 && i + 1 < flen) {
          lastPos = lastPos > -1 ? lastPos : 0;
          switch (f.charCodeAt(i + 1)) {
            case 100:
            // 'd'
            case 102:
              if (a >= argLen)
                break;
              if (args[a] == null) break;
              if (lastPos < i)
                str2 += f.slice(lastPos, i);
              str2 += Number(args[a]);
              lastPos = i + 2;
              i++;
              break;
            case 105:
              if (a >= argLen)
                break;
              if (args[a] == null) break;
              if (lastPos < i)
                str2 += f.slice(lastPos, i);
              str2 += Math.floor(Number(args[a]));
              lastPos = i + 2;
              i++;
              break;
            case 79:
            // 'O'
            case 111:
            // 'o'
            case 106:
              if (a >= argLen)
                break;
              if (args[a] === void 0) break;
              if (lastPos < i)
                str2 += f.slice(lastPos, i);
              var type = typeof args[a];
              if (type === "string") {
                str2 += "'" + args[a] + "'";
                lastPos = i + 2;
                i++;
                break;
              }
              if (type === "function") {
                str2 += args[a].name || "<anonymous>";
                lastPos = i + 2;
                i++;
                break;
              }
              str2 += ss(args[a]);
              lastPos = i + 2;
              i++;
              break;
            case 115:
              if (a >= argLen)
                break;
              if (lastPos < i)
                str2 += f.slice(lastPos, i);
              str2 += String(args[a]);
              lastPos = i + 2;
              i++;
              break;
            case 37:
              if (lastPos < i)
                str2 += f.slice(lastPos, i);
              str2 += "%";
              lastPos = i + 2;
              i++;
              a--;
              break;
          }
          ++a;
        }
        ++i;
      }
      if (lastPos === -1)
        return f;
      else if (lastPos < flen) {
        str2 += f.slice(lastPos);
      }
      return str2;
    }
  }
});

// ../../node_modules/.pnpm/atomic-sleep@1.0.0/node_modules/atomic-sleep/index.js
var require_atomic_sleep = __commonJS({
  "../../node_modules/.pnpm/atomic-sleep@1.0.0/node_modules/atomic-sleep/index.js"(exports, module) {
    "use strict";
    if (typeof SharedArrayBuffer !== "undefined" && typeof Atomics !== "undefined") {
      let sleep = function(ms) {
        const valid = ms > 0 && ms < Infinity;
        if (valid === false) {
          if (typeof ms !== "number" && typeof ms !== "bigint") {
            throw TypeError("sleep: ms must be a number");
          }
          throw RangeError("sleep: ms must be a number that is greater than 0 but less than Infinity");
        }
        Atomics.wait(nil, 0, 0, Number(ms));
      };
      const nil = new Int32Array(new SharedArrayBuffer(4));
      module.exports = sleep;
    } else {
      let sleep = function(ms) {
        const valid = ms > 0 && ms < Infinity;
        if (valid === false) {
          if (typeof ms !== "number" && typeof ms !== "bigint") {
            throw TypeError("sleep: ms must be a number");
          }
          throw RangeError("sleep: ms must be a number that is greater than 0 but less than Infinity");
        }
        const target = Date.now() + Number(ms);
        while (target > Date.now()) {
        }
      };
      module.exports = sleep;
    }
  }
});

// ../../node_modules/.pnpm/sonic-boom@4.2.1/node_modules/sonic-boom/index.js
var require_sonic_boom = __commonJS({
  "../../node_modules/.pnpm/sonic-boom@4.2.1/node_modules/sonic-boom/index.js"(exports, module) {
    "use strict";
    var fs = __require("fs");
    var EventEmitter = __require("events");
    var inherits = __require("util").inherits;
    var path = __require("path");
    var sleep = require_atomic_sleep();
    var assert = __require("assert");
    var BUSY_WRITE_TIMEOUT = 100;
    var kEmptyBuffer = Buffer.allocUnsafe(0);
    var MAX_WRITE = 16 * 1024;
    var kContentModeBuffer = "buffer";
    var kContentModeUtf8 = "utf8";
    var [major, minor] = (process.versions.node || "0.0").split(".").map(Number);
    var kCopyBuffer = major >= 22 && minor >= 7;
    function openFile(file, sonic) {
      sonic._opening = true;
      sonic._writing = true;
      sonic._asyncDrainScheduled = false;
      function fileOpened(err, fd) {
        if (err) {
          sonic._reopening = false;
          sonic._writing = false;
          sonic._opening = false;
          if (sonic.sync) {
            process.nextTick(() => {
              if (sonic.listenerCount("error") > 0) {
                sonic.emit("error", err);
              }
            });
          } else {
            sonic.emit("error", err);
          }
          return;
        }
        const reopening = sonic._reopening;
        sonic.fd = fd;
        sonic.file = file;
        sonic._reopening = false;
        sonic._opening = false;
        sonic._writing = false;
        if (sonic.sync) {
          process.nextTick(() => sonic.emit("ready"));
        } else {
          sonic.emit("ready");
        }
        if (sonic.destroyed) {
          return;
        }
        if (!sonic._writing && sonic._len > sonic.minLength || sonic._flushPending) {
          sonic._actualWrite();
        } else if (reopening) {
          process.nextTick(() => sonic.emit("drain"));
        }
      }
      const flags = sonic.append ? "a" : "w";
      const mode = sonic.mode;
      if (sonic.sync) {
        try {
          if (sonic.mkdir) fs.mkdirSync(path.dirname(file), { recursive: true });
          const fd = fs.openSync(file, flags, mode);
          fileOpened(null, fd);
        } catch (err) {
          fileOpened(err);
          throw err;
        }
      } else if (sonic.mkdir) {
        fs.mkdir(path.dirname(file), { recursive: true }, (err) => {
          if (err) return fileOpened(err);
          fs.open(file, flags, mode, fileOpened);
        });
      } else {
        fs.open(file, flags, mode, fileOpened);
      }
    }
    function SonicBoom(opts) {
      if (!(this instanceof SonicBoom)) {
        return new SonicBoom(opts);
      }
      let { fd, dest, minLength, maxLength, maxWrite, periodicFlush, sync, append = true, mkdir, retryEAGAIN, fsync, contentMode, mode } = opts || {};
      fd = fd || dest;
      this._len = 0;
      this.fd = -1;
      this._bufs = [];
      this._lens = [];
      this._writing = false;
      this._ending = false;
      this._reopening = false;
      this._asyncDrainScheduled = false;
      this._flushPending = false;
      this._hwm = Math.max(minLength || 0, 16387);
      this.file = null;
      this.destroyed = false;
      this.minLength = minLength || 0;
      this.maxLength = maxLength || 0;
      this.maxWrite = maxWrite || MAX_WRITE;
      this._periodicFlush = periodicFlush || 0;
      this._periodicFlushTimer = void 0;
      this.sync = sync || false;
      this.writable = true;
      this._fsync = fsync || false;
      this.append = append || false;
      this.mode = mode;
      this.retryEAGAIN = retryEAGAIN || (() => true);
      this.mkdir = mkdir || false;
      let fsWriteSync;
      let fsWrite;
      if (contentMode === kContentModeBuffer) {
        this._writingBuf = kEmptyBuffer;
        this.write = writeBuffer;
        this.flush = flushBuffer;
        this.flushSync = flushBufferSync;
        this._actualWrite = actualWriteBuffer;
        fsWriteSync = () => fs.writeSync(this.fd, this._writingBuf);
        fsWrite = () => fs.write(this.fd, this._writingBuf, this.release);
      } else if (contentMode === void 0 || contentMode === kContentModeUtf8) {
        this._writingBuf = "";
        this.write = write;
        this.flush = flush;
        this.flushSync = flushSync;
        this._actualWrite = actualWrite;
        fsWriteSync = () => {
          if (Buffer.isBuffer(this._writingBuf)) {
            return fs.writeSync(this.fd, this._writingBuf);
          }
          return fs.writeSync(this.fd, this._writingBuf, "utf8");
        };
        fsWrite = () => {
          if (Buffer.isBuffer(this._writingBuf)) {
            return fs.write(this.fd, this._writingBuf, this.release);
          }
          return fs.write(this.fd, this._writingBuf, "utf8", this.release);
        };
      } else {
        throw new Error(`SonicBoom supports "${kContentModeUtf8}" and "${kContentModeBuffer}", but passed ${contentMode}`);
      }
      if (typeof fd === "number") {
        this.fd = fd;
        process.nextTick(() => this.emit("ready"));
      } else if (typeof fd === "string") {
        openFile(fd, this);
      } else {
        throw new Error("SonicBoom supports only file descriptors and files");
      }
      if (this.minLength >= this.maxWrite) {
        throw new Error(`minLength should be smaller than maxWrite (${this.maxWrite})`);
      }
      this.release = (err, n) => {
        if (err) {
          if ((err.code === "EAGAIN" || err.code === "EBUSY") && this.retryEAGAIN(err, this._writingBuf.length, this._len - this._writingBuf.length)) {
            if (this.sync) {
              try {
                sleep(BUSY_WRITE_TIMEOUT);
                this.release(void 0, 0);
              } catch (err2) {
                this.release(err2);
              }
            } else {
              setTimeout(fsWrite, BUSY_WRITE_TIMEOUT);
            }
          } else {
            this._writing = false;
            this.emit("error", err);
          }
          return;
        }
        this.emit("write", n);
        const releasedBufObj = releaseWritingBuf(this._writingBuf, this._len, n);
        this._len = releasedBufObj.len;
        this._writingBuf = releasedBufObj.writingBuf;
        if (this._writingBuf.length) {
          if (!this.sync) {
            fsWrite();
            return;
          }
          try {
            do {
              const n2 = fsWriteSync();
              const releasedBufObj2 = releaseWritingBuf(this._writingBuf, this._len, n2);
              this._len = releasedBufObj2.len;
              this._writingBuf = releasedBufObj2.writingBuf;
            } while (this._writingBuf.length);
          } catch (err2) {
            this.release(err2);
            return;
          }
        }
        if (this._fsync) {
          fs.fsyncSync(this.fd);
        }
        const len = this._len;
        if (this._reopening) {
          this._writing = false;
          this._reopening = false;
          this.reopen();
        } else if (len > this.minLength) {
          this._actualWrite();
        } else if (this._ending) {
          if (len > 0) {
            this._actualWrite();
          } else {
            this._writing = false;
            actualClose(this);
          }
        } else {
          this._writing = false;
          if (this.sync) {
            if (!this._asyncDrainScheduled) {
              this._asyncDrainScheduled = true;
              process.nextTick(emitDrain, this);
            }
          } else {
            this.emit("drain");
          }
        }
      };
      this.on("newListener", function(name) {
        if (name === "drain") {
          this._asyncDrainScheduled = false;
        }
      });
      if (this._periodicFlush !== 0) {
        this._periodicFlushTimer = setInterval(() => this.flush(null), this._periodicFlush);
        this._periodicFlushTimer.unref();
      }
    }
    function releaseWritingBuf(writingBuf, len, n) {
      if (typeof writingBuf === "string") {
        writingBuf = Buffer.from(writingBuf);
      }
      len = Math.max(len - n, 0);
      writingBuf = writingBuf.subarray(n);
      return { writingBuf, len };
    }
    function emitDrain(sonic) {
      const hasListeners = sonic.listenerCount("drain") > 0;
      if (!hasListeners) return;
      sonic._asyncDrainScheduled = false;
      sonic.emit("drain");
    }
    inherits(SonicBoom, EventEmitter);
    function mergeBuf(bufs, len) {
      if (bufs.length === 0) {
        return kEmptyBuffer;
      }
      if (bufs.length === 1) {
        return bufs[0];
      }
      return Buffer.concat(bufs, len);
    }
    function write(data) {
      if (this.destroyed) {
        throw new Error("SonicBoom destroyed");
      }
      data = "" + data;
      const dataLen = Buffer.byteLength(data);
      const len = this._len + dataLen;
      const bufs = this._bufs;
      if (this.maxLength && len > this.maxLength) {
        this.emit("drop", data);
        return this._len < this._hwm;
      }
      if (bufs.length === 0 || Buffer.byteLength(bufs[bufs.length - 1]) + dataLen > this.maxWrite) {
        bufs.push(data);
      } else {
        bufs[bufs.length - 1] += data;
      }
      this._len = len;
      if (!this._writing && this._len >= this.minLength) {
        this._actualWrite();
      }
      return this._len < this._hwm;
    }
    function writeBuffer(data) {
      if (this.destroyed) {
        throw new Error("SonicBoom destroyed");
      }
      const len = this._len + data.length;
      const bufs = this._bufs;
      const lens = this._lens;
      if (this.maxLength && len > this.maxLength) {
        this.emit("drop", data);
        return this._len < this._hwm;
      }
      if (bufs.length === 0 || lens[lens.length - 1] + data.length > this.maxWrite) {
        bufs.push([data]);
        lens.push(data.length);
      } else {
        bufs[bufs.length - 1].push(data);
        lens[lens.length - 1] += data.length;
      }
      this._len = len;
      if (!this._writing && this._len >= this.minLength) {
        this._actualWrite();
      }
      return this._len < this._hwm;
    }
    function callFlushCallbackOnDrain(cb) {
      this._flushPending = true;
      const onDrain = () => {
        if (!this._fsync) {
          try {
            fs.fsync(this.fd, (err) => {
              this._flushPending = false;
              cb(err);
            });
          } catch (err) {
            cb(err);
          }
        } else {
          this._flushPending = false;
          cb();
        }
        this.off("error", onError);
      };
      const onError = (err) => {
        this._flushPending = false;
        cb(err);
        this.off("drain", onDrain);
      };
      this.once("drain", onDrain);
      this.once("error", onError);
    }
    function flush(cb) {
      if (cb != null && typeof cb !== "function") {
        throw new Error("flush cb must be a function");
      }
      if (this.destroyed) {
        const error = new Error("SonicBoom destroyed");
        if (cb) {
          cb(error);
          return;
        }
        throw error;
      }
      if (this.minLength <= 0) {
        cb?.();
        return;
      }
      if (cb) {
        callFlushCallbackOnDrain.call(this, cb);
      }
      if (this._writing) {
        return;
      }
      if (this._bufs.length === 0) {
        this._bufs.push("");
      }
      this._actualWrite();
    }
    function flushBuffer(cb) {
      if (cb != null && typeof cb !== "function") {
        throw new Error("flush cb must be a function");
      }
      if (this.destroyed) {
        const error = new Error("SonicBoom destroyed");
        if (cb) {
          cb(error);
          return;
        }
        throw error;
      }
      if (this.minLength <= 0) {
        cb?.();
        return;
      }
      if (cb) {
        callFlushCallbackOnDrain.call(this, cb);
      }
      if (this._writing) {
        return;
      }
      if (this._bufs.length === 0) {
        this._bufs.push([]);
        this._lens.push(0);
      }
      this._actualWrite();
    }
    SonicBoom.prototype.reopen = function(file) {
      if (this.destroyed) {
        throw new Error("SonicBoom destroyed");
      }
      if (this._opening) {
        this.once("ready", () => {
          this.reopen(file);
        });
        return;
      }
      if (this._ending) {
        return;
      }
      if (!this.file) {
        throw new Error("Unable to reopen a file descriptor, you must pass a file to SonicBoom");
      }
      if (file) {
        this.file = file;
      }
      this._reopening = true;
      if (this._writing) {
        return;
      }
      const fd = this.fd;
      this.once("ready", () => {
        if (fd !== this.fd) {
          fs.close(fd, (err) => {
            if (err) {
              return this.emit("error", err);
            }
          });
        }
      });
      openFile(this.file, this);
    };
    SonicBoom.prototype.end = function() {
      if (this.destroyed) {
        throw new Error("SonicBoom destroyed");
      }
      if (this._opening) {
        this.once("ready", () => {
          this.end();
        });
        return;
      }
      if (this._ending) {
        return;
      }
      this._ending = true;
      if (this._writing) {
        return;
      }
      if (this._len > 0 && this.fd >= 0) {
        this._actualWrite();
      } else {
        actualClose(this);
      }
    };
    function flushSync() {
      if (this.destroyed) {
        throw new Error("SonicBoom destroyed");
      }
      if (this.fd < 0) {
        throw new Error("sonic boom is not ready yet");
      }
      if (!this._writing && this._writingBuf.length > 0) {
        this._bufs.unshift(this._writingBuf);
        this._writingBuf = "";
      }
      let buf = "";
      while (this._bufs.length || buf.length) {
        if (buf.length <= 0) {
          buf = this._bufs[0];
        }
        try {
          const n = Buffer.isBuffer(buf) ? fs.writeSync(this.fd, buf) : fs.writeSync(this.fd, buf, "utf8");
          const releasedBufObj = releaseWritingBuf(buf, this._len, n);
          buf = releasedBufObj.writingBuf;
          this._len = releasedBufObj.len;
          if (buf.length <= 0) {
            this._bufs.shift();
          }
        } catch (err) {
          const shouldRetry = err.code === "EAGAIN" || err.code === "EBUSY";
          if (shouldRetry && !this.retryEAGAIN(err, buf.length, this._len - buf.length)) {
            throw err;
          }
          sleep(BUSY_WRITE_TIMEOUT);
        }
      }
      try {
        fs.fsyncSync(this.fd);
      } catch {
      }
    }
    function flushBufferSync() {
      if (this.destroyed) {
        throw new Error("SonicBoom destroyed");
      }
      if (this.fd < 0) {
        throw new Error("sonic boom is not ready yet");
      }
      if (!this._writing && this._writingBuf.length > 0) {
        this._bufs.unshift([this._writingBuf]);
        this._writingBuf = kEmptyBuffer;
      }
      let buf = kEmptyBuffer;
      while (this._bufs.length || buf.length) {
        if (buf.length <= 0) {
          buf = mergeBuf(this._bufs[0], this._lens[0]);
        }
        try {
          const n = fs.writeSync(this.fd, buf);
          buf = buf.subarray(n);
          this._len = Math.max(this._len - n, 0);
          if (buf.length <= 0) {
            this._bufs.shift();
            this._lens.shift();
          }
        } catch (err) {
          const shouldRetry = err.code === "EAGAIN" || err.code === "EBUSY";
          if (shouldRetry && !this.retryEAGAIN(err, buf.length, this._len - buf.length)) {
            throw err;
          }
          sleep(BUSY_WRITE_TIMEOUT);
        }
      }
    }
    SonicBoom.prototype.destroy = function() {
      if (this.destroyed) {
        return;
      }
      actualClose(this);
    };
    function actualWrite() {
      const release = this.release;
      this._writing = true;
      this._writingBuf = this._writingBuf.length ? this._writingBuf : this._bufs.shift() || "";
      if (this.sync) {
        try {
          const written = Buffer.isBuffer(this._writingBuf) ? fs.writeSync(this.fd, this._writingBuf) : fs.writeSync(this.fd, this._writingBuf, "utf8");
          release(null, written);
        } catch (err) {
          release(err);
        }
      } else {
        fs.write(this.fd, this._writingBuf, release);
      }
    }
    function actualWriteBuffer() {
      const release = this.release;
      this._writing = true;
      this._writingBuf = this._writingBuf.length ? this._writingBuf : mergeBuf(this._bufs.shift(), this._lens.shift());
      if (this.sync) {
        try {
          const written = fs.writeSync(this.fd, this._writingBuf);
          release(null, written);
        } catch (err) {
          release(err);
        }
      } else {
        if (kCopyBuffer) {
          this._writingBuf = Buffer.from(this._writingBuf);
        }
        fs.write(this.fd, this._writingBuf, release);
      }
    }
    function actualClose(sonic) {
      if (sonic.fd === -1) {
        sonic.once("ready", actualClose.bind(null, sonic));
        return;
      }
      if (sonic._periodicFlushTimer !== void 0) {
        clearInterval(sonic._periodicFlushTimer);
      }
      sonic.destroyed = true;
      sonic._bufs = [];
      sonic._lens = [];
      assert(typeof sonic.fd === "number", `sonic.fd must be a number, got ${typeof sonic.fd}`);
      try {
        fs.fsync(sonic.fd, closeWrapped);
      } catch {
      }
      function closeWrapped() {
        if (sonic.fd !== 1 && sonic.fd !== 2) {
          fs.close(sonic.fd, done);
        } else {
          done();
        }
      }
      function done(err) {
        if (err) {
          sonic.emit("error", err);
          return;
        }
        if (sonic._ending && !sonic._writing) {
          sonic.emit("finish");
        }
        sonic.emit("close");
      }
    }
    SonicBoom.SonicBoom = SonicBoom;
    SonicBoom.default = SonicBoom;
    module.exports = SonicBoom;
  }
});

// ../../node_modules/.pnpm/on-exit-leak-free@2.1.2/node_modules/on-exit-leak-free/index.js
var require_on_exit_leak_free = __commonJS({
  "../../node_modules/.pnpm/on-exit-leak-free@2.1.2/node_modules/on-exit-leak-free/index.js"(exports, module) {
    "use strict";
    var refs = {
      exit: [],
      beforeExit: []
    };
    var functions = {
      exit: onExit,
      beforeExit: onBeforeExit
    };
    var registry;
    function ensureRegistry() {
      if (registry === void 0) {
        registry = new FinalizationRegistry(clear);
      }
    }
    function install(event) {
      if (refs[event].length > 0) {
        return;
      }
      process.on(event, functions[event]);
    }
    function uninstall(event) {
      if (refs[event].length > 0) {
        return;
      }
      process.removeListener(event, functions[event]);
      if (refs.exit.length === 0 && refs.beforeExit.length === 0) {
        registry = void 0;
      }
    }
    function onExit() {
      callRefs("exit");
    }
    function onBeforeExit() {
      callRefs("beforeExit");
    }
    function callRefs(event) {
      for (const ref of refs[event]) {
        const obj2 = ref.deref();
        const fn = ref.fn;
        if (obj2 !== void 0) {
          fn(obj2, event);
        }
      }
      refs[event] = [];
    }
    function clear(ref) {
      for (const event of ["exit", "beforeExit"]) {
        const index2 = refs[event].indexOf(ref);
        refs[event].splice(index2, index2 + 1);
        uninstall(event);
      }
    }
    function _register(event, obj2, fn) {
      if (obj2 === void 0) {
        throw new Error("the object can't be undefined");
      }
      install(event);
      const ref = new WeakRef(obj2);
      ref.fn = fn;
      ensureRegistry();
      registry.register(obj2, ref);
      refs[event].push(ref);
    }
    function register(obj2, fn) {
      _register("exit", obj2, fn);
    }
    function registerBeforeExit(obj2, fn) {
      _register("beforeExit", obj2, fn);
    }
    function unregister(obj2) {
      if (registry === void 0) {
        return;
      }
      registry.unregister(obj2);
      for (const event of ["exit", "beforeExit"]) {
        refs[event] = refs[event].filter((ref) => {
          const _obj = ref.deref();
          return _obj && _obj !== obj2;
        });
        uninstall(event);
      }
    }
    module.exports = {
      register,
      registerBeforeExit,
      unregister
    };
  }
});

// ../../node_modules/.pnpm/thread-stream@4.2.1/node_modules/thread-stream/package.json
var require_package = __commonJS({
  "../../node_modules/.pnpm/thread-stream@4.2.1/node_modules/thread-stream/package.json"(exports, module) {
    module.exports = {
      name: "thread-stream",
      version: "4.2.1",
      description: "A streaming way to send data to a Node.js Worker Thread",
      main: "index.js",
      types: "index.d.ts",
      engines: {
        node: ">=20"
      },
      dependencies: {
        "real-require": "^1.0.0"
      },
      devDependencies: {
        "@types/node": "^26.1.1",
        "@yao-pkg/pkg": "^6.0.0",
        borp: "^1.0.0",
        desm: "^1.3.0",
        eslint: "^9.39.1",
        fastbench: "^1.0.1",
        neostandard: "^0.13.0",
        "pino-elasticsearch": "^9.0.0",
        "sonic-boom": "^5.0.0",
        "ts-node": "^10.8.0",
        tsd: "^0.33.0",
        typescript: "~5.7.3"
      },
      scripts: {
        build: "tsc --noEmit",
        lint: "eslint",
        test: 'npm run lint && npm run build && npm run test:types && npm run transpile && borp --expose-gc --pattern "test/*.test.{js,mjs}"',
        "test:ci": 'npm run lint && npm run test:types && npm run transpile && borp --expose-gc --pattern "test/*.test.{js,mjs}"',
        "test:types": "tsd",
        "test:yarn": 'npm run transpile && borp --expose-gc --pattern "test/*.test.js"',
        transpile: "sh ./test/ts/transpile.sh"
      },
      tsd: {
        directory: "test/types"
      },
      repository: {
        type: "git",
        url: "git+https://github.com/mcollina/thread-stream.git"
      },
      keywords: [
        "worker",
        "thread",
        "threads",
        "stream"
      ],
      author: "Matteo Collina <hello@matteocollina.com>",
      license: "MIT",
      bugs: {
        url: "https://github.com/mcollina/thread-stream/issues"
      },
      homepage: "https://github.com/mcollina/thread-stream#readme"
    };
  }
});

// ../../node_modules/.pnpm/thread-stream@4.2.1/node_modules/thread-stream/lib/wait.js
var require_wait = __commonJS({
  "../../node_modules/.pnpm/thread-stream@4.2.1/node_modules/thread-stream/lib/wait.js"(exports, module) {
    "use strict";
    var WAIT_MS = 1e4;
    function wait(state, index2, expected, timeout, done) {
      const max = timeout === Infinity ? Infinity : Date.now() + timeout;
      const check = (previous) => {
        const current = Atomics.load(state, index2);
        if (current >= expected) {
          done(null, "ok");
          return;
        }
        if (previous !== void 0 && current !== previous) {
          done(null, "not-equal");
          return;
        }
        if (max !== Infinity && Date.now() > max) {
          done(null, "timed-out");
          return;
        }
        const remaining = max === Infinity ? WAIT_MS : Math.min(WAIT_MS, Math.max(1, max - Date.now()));
        const result2 = Atomics.waitAsync(state, index2, current, remaining);
        if (result2.async) {
          result2.value.then((res) => {
            if (res === "ok") {
              const latest = Atomics.load(state, index2);
              done(null, latest >= expected ? "ok" : "not-equal");
              return;
            }
            check(current);
          });
        } else {
          setImmediate(done, null, "not-equal");
        }
      };
      check();
    }
    function waitDiff(state, index2, expected, timeout, done) {
      const max = timeout === Infinity ? Infinity : Date.now() + timeout;
      const check = () => {
        const current = Atomics.load(state, index2);
        if (current !== expected) {
          done(null, "ok");
          return;
        }
        if (max !== Infinity && Date.now() > max) {
          done(null, "timed-out");
          return;
        }
        const remaining = max === Infinity ? WAIT_MS : Math.min(WAIT_MS, Math.max(1, max - Date.now()));
        const result2 = Atomics.waitAsync(state, index2, expected, remaining);
        if (result2.async) {
          result2.value.then((res) => {
            if (res === "ok") {
              done(null, "ok");
              return;
            }
            check();
          });
        } else {
          setImmediate(check);
        }
      };
      check();
    }
    module.exports = { wait, waitDiff };
  }
});

// ../../node_modules/.pnpm/thread-stream@4.2.1/node_modules/thread-stream/lib/indexes.js
var require_indexes = __commonJS({
  "../../node_modules/.pnpm/thread-stream@4.2.1/node_modules/thread-stream/lib/indexes.js"(exports, module) {
    "use strict";
    var SEQ_INDEX = 2;
    var WRITE_INDEX = 4;
    var READ_INDEX = 8;
    module.exports = {
      WRITE_INDEX,
      READ_INDEX,
      SEQ_INDEX
    };
  }
});

// ../../node_modules/.pnpm/thread-stream@4.2.1/node_modules/thread-stream/index.js
var require_thread_stream = __commonJS({
  "../../node_modules/.pnpm/thread-stream@4.2.1/node_modules/thread-stream/index.js"(exports, module) {
    "use strict";
    var { version } = require_package();
    var { EventEmitter } = __require("events");
    var { Worker } = __require("worker_threads");
    var { join: join3 } = __require("path");
    var { pathToFileURL } = __require("url");
    var { wait } = require_wait();
    var {
      WRITE_INDEX,
      READ_INDEX,
      SEQ_INDEX
    } = require_indexes();
    var buffer = __require("buffer");
    var assert = __require("assert");
    var kImpl = /* @__PURE__ */ Symbol("kImpl");
    var MAX_STRING = buffer.constants.MAX_STRING_LENGTH;
    function noop() {
    }
    function updateState(stream, fn) {
      Atomics.add(stream[kImpl].state, SEQ_INDEX, 1);
      fn();
      Atomics.add(stream[kImpl].state, SEQ_INDEX, 1);
      Atomics.notify(stream[kImpl].state, SEQ_INDEX);
    }
    function resetIndexes(stream) {
      updateState(stream, () => {
        Atomics.store(stream[kImpl].state, READ_INDEX, 0);
        Atomics.store(stream[kImpl].state, WRITE_INDEX, 0);
      });
      Atomics.notify(stream[kImpl].state, READ_INDEX);
    }
    var FakeWeakRef = class {
      constructor(value) {
        this._value = value;
      }
      deref() {
        return this._value;
      }
    };
    var FakeFinalizationRegistry = class {
      register() {
      }
      unregister() {
      }
    };
    var FinalizationRegistry2 = process.env.NODE_V8_COVERAGE ? FakeFinalizationRegistry : global.FinalizationRegistry || FakeFinalizationRegistry;
    var WeakRef2 = process.env.NODE_V8_COVERAGE ? FakeWeakRef : global.WeakRef || FakeWeakRef;
    var registry = new FinalizationRegistry2((worker) => {
      if (worker.exited) {
        return;
      }
      worker.terminate();
    });
    function createWorker(stream, opts) {
      const { filename, workerData } = opts;
      const bundlerOverrides = "__bundlerPathsOverrides" in globalThis ? globalThis.__bundlerPathsOverrides : {};
      const toExecute = bundlerOverrides["thread-stream-worker"] || join3(__dirname, "lib", "worker.js");
      const worker = new Worker(toExecute, {
        ...opts.workerOpts,
        name: opts.workerOpts?.name || "thread-stream",
        trackUnmanagedFds: false,
        workerData: {
          filename: filename.indexOf("file://") === 0 ? filename : pathToFileURL(filename).href,
          dataBuf: stream[kImpl].dataBuf,
          stateBuf: stream[kImpl].stateBuf,
          workerData: {
            $context: {
              threadStreamVersion: version
            },
            ...workerData
          }
        }
      });
      worker.stream = new FakeWeakRef(stream);
      worker.on("message", onWorkerMessage);
      worker.on("exit", onWorkerExit);
      registry.register(stream, worker);
      return worker;
    }
    function drain(stream) {
      assert(!stream[kImpl].sync);
      if (stream[kImpl].needDrain) {
        stream[kImpl].needDrain = false;
        stream.emit("drain");
      }
    }
    function nextFlush(stream) {
      while (true) {
        const writeIndex = Atomics.load(stream[kImpl].state, WRITE_INDEX);
        if (stream.destroyed || writeIndex < 0) {
          return;
        }
        const leftover = stream[kImpl].data.length - writeIndex;
        if (leftover > 0) {
          if (stream[kImpl].bufLen === 0) {
            stream[kImpl].flushing = false;
            if (stream[kImpl].ending) {
              end(stream);
            } else if (stream[kImpl].needDrain) {
              process.nextTick(drain, stream);
            }
            return;
          }
          write(stream, leftover, noop);
          continue;
        }
        if (leftover === 0) {
          if (writeIndex === 0 && stream[kImpl].bufLen === 0) {
            return;
          }
          waitForRead(stream, () => {
            if (stream.destroyed) {
              return;
            }
            resetIndexes(stream);
            nextFlush(stream);
          });
          return;
        }
        destroy(stream, new Error("overwritten"));
        return;
      }
    }
    function onWorkerMessage(msg) {
      const stream = this.stream.deref();
      if (stream === void 0) {
        this.exited = true;
        this.terminate();
        return;
      }
      if (msg?.code == null) {
        return;
      }
      switch (msg.code) {
        case "READY":
          if (!stream[kImpl].ending) {
            this.stream = new WeakRef2(stream);
          }
          waitForRead(stream, () => {
            stream[kImpl].ready = true;
            stream.emit("ready");
          });
          break;
        case "ERROR":
          destroy(stream, msg.err);
          break;
        case "EVENT":
          if (Array.isArray(msg.args)) {
            stream.emit(msg.name, ...msg.args);
          } else {
            stream.emit(msg.name, msg.args);
          }
          break;
        case "FLUSHED": {
          if (msg.context !== "thread-stream") {
            destroy(stream, new Error("this should not happen: " + msg.code));
            break;
          }
          const cb = stream[kImpl].flushCallbacks.get(msg.id);
          if (cb) {
            stream[kImpl].flushCallbacks.delete(msg.id);
            process.nextTick(cb);
          }
          break;
        }
        case "WARNING":
          process.emitWarning(msg.err);
          break;
        default:
          destroy(stream, new Error("this should not happen: " + msg.code));
      }
    }
    function onWorkerExit(code) {
      const stream = this.stream.deref();
      if (stream === void 0) {
        return;
      }
      registry.unregister(stream);
      stream.worker.exited = true;
      stream.worker.off("exit", onWorkerExit);
      destroy(stream, code !== 0 ? new Error("the worker thread exited") : null);
    }
    var ThreadStream = class extends EventEmitter {
      constructor(opts = {}) {
        super();
        if (opts.bufferSize < 4) {
          throw new Error("bufferSize must at least fit a 4-byte utf-8 char");
        }
        this[kImpl] = {};
        this[kImpl].stateBuf = new SharedArrayBuffer(128);
        this[kImpl].state = new Int32Array(this[kImpl].stateBuf);
        this[kImpl].dataBuf = new SharedArrayBuffer(opts.bufferSize || 4 * 1024 * 1024);
        this[kImpl].data = Buffer.from(this[kImpl].dataBuf);
        this[kImpl].sync = opts.sync || false;
        this[kImpl].ending = false;
        this[kImpl].ended = false;
        this[kImpl].needDrain = false;
        this[kImpl].destroyed = false;
        this[kImpl].flushing = false;
        this[kImpl].ready = false;
        this[kImpl].finished = false;
        this[kImpl].errored = null;
        this[kImpl].closed = false;
        this[kImpl].buf = [];
        this[kImpl].bufHead = 0;
        this[kImpl].bufLen = 0;
        this[kImpl].flushCallbacks = /* @__PURE__ */ new Map();
        this[kImpl].nextFlushId = 0;
        this[kImpl].flushRetainCount = 0;
        this[kImpl].userRef = true;
        this.worker = createWorker(this, opts);
        this.on("message", (message, transferList) => {
          this.worker.postMessage(message, transferList);
        });
      }
      write(data) {
        const dataBuf = Buffer.isBuffer(data) ? data : Buffer.from(data);
        if (this[kImpl].destroyed) {
          error(this, new Error("the worker has exited"));
          return false;
        }
        if (this[kImpl].ending) {
          error(this, new Error("the worker is ending"));
          return false;
        }
        if (this[kImpl].flushing && this[kImpl].bufLen + dataBuf.length >= MAX_STRING) {
          try {
            writeSync(this);
            this[kImpl].flushing = true;
          } catch (err) {
            destroy(this, err);
            return false;
          }
        }
        this[kImpl].buf.push(dataBuf);
        this[kImpl].bufLen += dataBuf.length;
        if (this[kImpl].sync) {
          try {
            writeSync(this);
            return true;
          } catch (err) {
            destroy(this, err);
            return false;
          }
        }
        if (!this[kImpl].flushing) {
          this[kImpl].flushing = true;
          setImmediate(nextFlush, this);
        }
        this[kImpl].needDrain = this[kImpl].data.length - this[kImpl].bufLen - Atomics.load(this[kImpl].state, WRITE_INDEX) <= 0;
        return !this[kImpl].needDrain;
      }
      end() {
        if (this[kImpl].destroyed) {
          return;
        }
        this[kImpl].ending = true;
        this.worker.stream = new FakeWeakRef(this);
        end(this);
      }
      flush(cb) {
        const userCb = typeof cb === "function" ? cb : null;
        cb = userCb || noop;
        if (userCb) {
          retainWorkerForPendingFlush(this);
        }
        let finished = false;
        const done = (err) => {
          if (finished) {
            return;
          }
          finished = true;
          if (userCb) {
            releaseWorkerForPendingFlush(this);
          }
          cb(err);
        };
        flushBuffer(this, (err) => {
          if (err) {
            process.nextTick(done, err);
            return;
          }
          requestWorkerFlush(this, done);
        });
      }
      flushSync() {
        if (this[kImpl].destroyed) {
          return;
        }
        writeSync(this);
        flushSync(this);
      }
      unref() {
        this[kImpl].userRef = false;
        if (this[kImpl].flushRetainCount === 0) {
          this.worker.unref();
        }
      }
      ref() {
        this[kImpl].userRef = true;
        this.worker.ref();
      }
      get ready() {
        return this[kImpl].ready;
      }
      get destroyed() {
        return this[kImpl].destroyed;
      }
      get closed() {
        return this[kImpl].closed;
      }
      get writable() {
        return !this[kImpl].destroyed && !this[kImpl].ending;
      }
      get writableEnded() {
        return this[kImpl].ending;
      }
      get writableFinished() {
        return this[kImpl].finished;
      }
      get writableNeedDrain() {
        return this[kImpl].needDrain;
      }
      get writableObjectMode() {
        return false;
      }
      get writableErrored() {
        return this[kImpl].errored;
      }
    };
    function flushBuffer(stream, cb) {
      if (stream[kImpl].destroyed) {
        process.nextTick(cb, new Error("the worker has exited"));
        return;
      }
      if (!stream[kImpl].sync && (stream[kImpl].flushing || stream[kImpl].bufLen > 0)) {
        setImmediate(flushBuffer, stream, cb);
        return;
      }
      waitForRead(stream, cb);
    }
    function waitForRead(stream, cb) {
      const writeIndex = Atomics.load(stream[kImpl].state, WRITE_INDEX);
      wait(stream[kImpl].state, READ_INDEX, writeIndex, Infinity, (err, res) => {
        if (err) {
          destroy(stream, err);
          cb(err);
          return;
        }
        if (res !== "ok") {
          waitForRead(stream, cb);
          return;
        }
        cb();
      });
    }
    function retainWorkerForPendingFlush(stream) {
      if (stream[kImpl].flushRetainCount === 0) {
        stream.worker.ref();
      }
      stream[kImpl].flushRetainCount++;
    }
    function releaseWorkerForPendingFlush(stream) {
      if (stream[kImpl].flushRetainCount === 0) {
        return;
      }
      stream[kImpl].flushRetainCount--;
      if (stream[kImpl].flushRetainCount === 0 && !stream[kImpl].userRef) {
        stream.worker.unref();
      }
    }
    function requestWorkerFlush(stream, cb) {
      if (stream[kImpl].destroyed) {
        process.nextTick(cb, new Error("the worker has exited"));
        return;
      }
      if (!stream[kImpl].ready) {
        const onReady = () => {
          cleanup();
          requestWorkerFlush(stream, cb);
        };
        const onClose = () => {
          cleanup();
          process.nextTick(cb, new Error("the worker has exited"));
        };
        const cleanup = () => {
          stream.off("ready", onReady);
          stream.off("close", onClose);
        };
        stream.once("ready", onReady);
        stream.once("close", onClose);
        return;
      }
      const id = ++stream[kImpl].nextFlushId;
      stream[kImpl].flushCallbacks.set(id, cb);
      try {
        stream.worker.postMessage({
          code: "FLUSH",
          context: "thread-stream",
          id
        });
      } catch (err) {
        stream[kImpl].flushCallbacks.delete(id);
        destroy(stream, err);
        process.nextTick(cb, err);
      }
    }
    function failPendingFlushCallbacks(stream, err) {
      const callbacks = stream[kImpl].flushCallbacks;
      if (callbacks.size === 0) {
        return;
      }
      const flushErr = err || new Error("the worker has exited");
      for (const cb of callbacks.values()) {
        process.nextTick(cb, flushErr);
      }
      callbacks.clear();
    }
    function error(stream, err) {
      setImmediate(() => {
        stream.emit("error", err);
      });
    }
    function destroy(stream, err) {
      if (stream[kImpl].destroyed) {
        return;
      }
      stream[kImpl].destroyed = true;
      failPendingFlushCallbacks(stream, err);
      if (err) {
        stream[kImpl].errored = err;
        error(stream, err);
      }
      if (!stream.worker.exited) {
        stream.worker.terminate().catch(() => {
        }).then(() => {
          stream[kImpl].closed = true;
          stream.emit("close");
        });
      } else {
        setImmediate(() => {
          stream[kImpl].closed = true;
          stream.emit("close");
        });
      }
    }
    function write(stream, maxBytes, cb) {
      const current = Atomics.load(stream[kImpl].state, WRITE_INDEX);
      let offset = current;
      let remaining = maxBytes;
      while (remaining > 0 && stream[kImpl].bufLen !== 0) {
        const head = stream[kImpl].bufHead;
        const buf = stream[kImpl].buf[head];
        if (buf.length <= remaining) {
          buf.copy(stream[kImpl].data, offset);
          offset += buf.length;
          remaining -= buf.length;
          stream[kImpl].bufLen -= buf.length;
          stream[kImpl].bufHead = head + 1;
          if (stream[kImpl].bufHead === stream[kImpl].buf.length) {
            stream[kImpl].buf.length = 0;
            stream[kImpl].bufHead = 0;
          } else if (stream[kImpl].bufHead >= 1024 && stream[kImpl].bufHead * 2 >= stream[kImpl].buf.length) {
            stream[kImpl].buf.splice(0, stream[kImpl].bufHead);
            stream[kImpl].bufHead = 0;
          }
          continue;
        }
        buf.copy(stream[kImpl].data, offset, 0, remaining);
        stream[kImpl].buf[head] = buf.subarray(remaining);
        stream[kImpl].bufLen -= remaining;
        offset += remaining;
        remaining = 0;
      }
      updateState(stream, () => {
        Atomics.store(stream[kImpl].state, WRITE_INDEX, offset);
      });
      cb();
      return true;
    }
    function end(stream) {
      if (stream[kImpl].ended || !stream[kImpl].ending || stream[kImpl].flushing) {
        return;
      }
      stream[kImpl].ended = true;
      try {
        stream.flushSync();
        let readIndex = Atomics.load(stream[kImpl].state, READ_INDEX);
        updateState(stream, () => {
          Atomics.store(stream[kImpl].state, WRITE_INDEX, -1);
        });
        let spins = 0;
        while (readIndex !== -1) {
          Atomics.wait(stream[kImpl].state, READ_INDEX, readIndex, 1e3);
          readIndex = Atomics.load(stream[kImpl].state, READ_INDEX);
          if (readIndex === -2) {
            destroy(stream, new Error("end() failed"));
            return;
          }
          if (++spins === 10) {
            destroy(stream, new Error("end() took too long (10s)"));
            return;
          }
        }
        process.nextTick(() => {
          stream[kImpl].finished = true;
          stream.emit("finish");
        });
      } catch (err) {
        destroy(stream, err);
      }
    }
    function writeSync(stream) {
      const cb = () => {
        if (stream[kImpl].ending) {
          end(stream);
        } else if (stream[kImpl].needDrain) {
          process.nextTick(drain, stream);
        }
      };
      stream[kImpl].flushing = false;
      while (stream[kImpl].bufLen !== 0) {
        const writeIndex = Atomics.load(stream[kImpl].state, WRITE_INDEX);
        if (writeIndex < 0) {
          throw new Error("_writeSync failed");
        }
        const leftover = stream[kImpl].data.length - writeIndex;
        if (leftover === 0) {
          flushSync(stream);
          resetIndexes(stream);
          continue;
        } else if (leftover < 0) {
          throw new Error("overwritten");
        }
        write(stream, leftover, cb);
      }
    }
    function flushSync(stream) {
      if (stream[kImpl].flushing) {
        throw new Error("unable to flush while flushing");
      }
      const writeIndex = Atomics.load(stream[kImpl].state, WRITE_INDEX);
      let spins = 0;
      while (true) {
        const readIndex = Atomics.load(stream[kImpl].state, READ_INDEX);
        if (readIndex === -2) {
          throw Error("_flushSync failed");
        }
        if (readIndex !== writeIndex) {
          Atomics.wait(stream[kImpl].state, READ_INDEX, readIndex, 1e3);
        } else {
          break;
        }
        if (++spins === 10) {
          throw new Error("_flushSync took too long (10s)");
        }
      }
    }
    module.exports = ThreadStream;
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/transport.js
var require_transport = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/transport.js"(exports, module) {
    "use strict";
    var { createRequire } = __require("module");
    var { existsSync: existsSync2 } = __require("node:fs");
    var getCallers = require_caller();
    var { join: join3, isAbsolute, sep } = __require("node:path");
    var { fileURLToPath } = __require("node:url");
    var sleep = require_atomic_sleep();
    var onExit = require_on_exit_leak_free();
    var ThreadStream = require_thread_stream();
    var { transportUsesMultistreamSym } = require_symbols();
    function setupOnExit(stream) {
      onExit.register(stream, autoEnd);
      onExit.registerBeforeExit(stream, flush);
      stream.on("close", function() {
        onExit.unregister(stream);
      });
    }
    function hasPreloadFlags() {
      const execArgv = process.execArgv;
      for (let i = 0; i < execArgv.length; i++) {
        const arg = execArgv[i];
        if (arg === "--import" || arg === "--require" || arg === "-r") {
          return true;
        }
        if (arg.startsWith("--import=") || arg.startsWith("--require=") || arg.startsWith("-r=")) {
          return true;
        }
      }
      return false;
    }
    function sanitizeNodeOptions(nodeOptions) {
      const tokens = nodeOptions.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g);
      if (!tokens) {
        return nodeOptions;
      }
      const sanitized = [];
      let changed = false;
      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        if (token === "--require" || token === "-r" || token === "--import") {
          const next = tokens[i + 1];
          if (next && shouldDropPreload(next)) {
            changed = true;
            i++;
            continue;
          }
          sanitized.push(token);
          if (next) {
            sanitized.push(next);
            i++;
          }
          continue;
        }
        if (token.startsWith("--require=") || token.startsWith("-r=") || token.startsWith("--import=")) {
          const value = token.slice(token.indexOf("=") + 1);
          if (shouldDropPreload(value)) {
            changed = true;
            continue;
          }
        }
        sanitized.push(token);
      }
      return changed ? sanitized.join(" ") : nodeOptions;
    }
    function shouldDropPreload(value) {
      const unquoted = stripQuotes(value);
      if (!unquoted) {
        return false;
      }
      let path = unquoted;
      if (path.startsWith("file://")) {
        try {
          path = fileURLToPath(path);
        } catch {
          return false;
        }
      }
      return isAbsolute(path) && !existsSync2(path);
    }
    function stripQuotes(value) {
      const first = value[0];
      const last = value[value.length - 1];
      if (first === '"' && last === '"' || first === "'" && last === "'") {
        return value.slice(1, -1);
      }
      return value;
    }
    function buildStream(filename, workerData, workerOpts, sync, name) {
      if (!workerOpts.execArgv && hasPreloadFlags() && __require.main === void 0) {
        workerOpts = {
          ...workerOpts,
          execArgv: []
        };
      }
      if (!workerOpts.env && process.env.NODE_OPTIONS) {
        const nodeOptions = sanitizeNodeOptions(process.env.NODE_OPTIONS);
        if (nodeOptions !== process.env.NODE_OPTIONS) {
          workerOpts = {
            ...workerOpts,
            env: {
              ...process.env,
              NODE_OPTIONS: nodeOptions
            }
          };
        }
      }
      workerOpts = { ...workerOpts, name };
      const stream = new ThreadStream({
        filename,
        workerData,
        workerOpts,
        sync
      });
      stream.on("ready", onReady);
      stream.on("close", function() {
        process.removeListener("exit", onExit2);
      });
      process.on("exit", onExit2);
      function onReady() {
        process.removeListener("exit", onExit2);
        stream.unref();
        if (workerOpts.autoEnd !== false) {
          setupOnExit(stream);
        }
      }
      function onExit2() {
        if (stream.closed) {
          return;
        }
        stream.flushSync();
        sleep(100);
        stream.end();
      }
      return stream;
    }
    function autoEnd(stream) {
      stream.ref();
      stream.flushSync();
      stream.end();
      stream.once("close", function() {
        stream.unref();
      });
    }
    function flush(stream) {
      stream.flushSync();
    }
    function transport(fullOptions) {
      const { pipeline, targets, levels, dedupe, worker = {}, caller = getCallers(), sync = false } = fullOptions;
      const options = {
        ...fullOptions.options
      };
      let usesMultistream = false;
      const callers = typeof caller === "string" ? [caller] : caller;
      const bundlerOverrides = typeof globalThis === "object" && Object.prototype.hasOwnProperty.call(globalThis, "__bundlerPathsOverrides") && globalThis.__bundlerPathsOverrides && typeof globalThis.__bundlerPathsOverrides === "object" ? globalThis.__bundlerPathsOverrides : /* @__PURE__ */ Object.create(null);
      let target = fullOptions.target;
      if (target && targets) {
        throw new Error("only one of target or targets can be specified");
      }
      if (targets) {
        target = bundlerOverrides["pino-worker"] || join3(__dirname, "worker.js");
        options.targets = targets.filter((dest) => dest.target).map((dest) => {
          return {
            ...dest,
            target: fixTarget(dest.target)
          };
        });
        options.pipelines = targets.filter((dest) => dest.pipeline).map((dest) => {
          return dest.pipeline.map((t) => {
            return {
              ...t,
              level: dest.level,
              // duplicate the pipeline `level` property defined in the upper level
              target: fixTarget(t.target)
            };
          });
        });
        const targetsHaveLevel = options.targets.some((t) => t.level != null);
        const pipelinesHaveLevel = options.pipelines.some((p) => p.some((t) => t.level != null));
        usesMultistream = options.targets.length + options.pipelines.length > 1 || targetsHaveLevel || pipelinesHaveLevel;
      } else if (pipeline) {
        target = bundlerOverrides["pino-worker"] || join3(__dirname, "worker.js");
        options.pipelines = [pipeline.map((dest) => {
          return {
            ...dest,
            target: fixTarget(dest.target)
          };
        })];
      }
      if (levels) {
        options.levels = levels;
      }
      if (dedupe) {
        options.dedupe = dedupe;
      }
      options.pinoWillSendConfig = true;
      const name = targets || pipeline ? "pino.transport" : target;
      const stream = buildStream(fixTarget(target), options, worker, sync, name);
      if (usesMultistream) {
        stream[transportUsesMultistreamSym] = true;
      }
      return stream;
      function fixTarget(origin) {
        origin = bundlerOverrides[origin] || origin;
        if (isAbsolute(origin) || origin.indexOf("file://") === 0) {
          return origin;
        }
        if (origin === "pino/file") {
          return join3(__dirname, "..", "file.js");
        }
        let fixTarget2;
        for (const filePath of callers) {
          try {
            const context = filePath === "node:repl" ? process.cwd() + sep : filePath;
            fixTarget2 = createRequire(context).resolve(origin);
            break;
          } catch (err) {
            continue;
          }
        }
        if (!fixTarget2) {
          throw new Error(`unable to determine transport target for "${origin}"`);
        }
        return fixTarget2;
      }
    }
    module.exports = transport;
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/tools.js
var require_tools = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/tools.js"(exports, module) {
    "use strict";
    var diagChan = __require("node:diagnostics_channel");
    var format = require_quick_format_unescaped();
    var { mapHttpRequest, mapHttpResponse } = require_pino_std_serializers();
    var SonicBoom = require_sonic_boom();
    var onExit = require_on_exit_leak_free();
    var {
      lsCacheSym,
      chindingsSym,
      writeSym,
      serializersSym,
      formatOptsSym,
      endSym,
      stringifiersSym,
      stringifySym,
      stringifySafeSym,
      wildcardFirstSym,
      nestedKeySym,
      formattersSym,
      messageKeySym,
      errorKeySym,
      nestedKeyStrSym,
      msgPrefixSym
    } = require_symbols();
    var { isMainThread } = __require("worker_threads");
    var transport = require_transport();
    var [nodeMajor] = process.versions.node.split(".").map((v) => Number(v));
    var asJsonChan = diagChan.tracingChannel("pino_asJson");
    var asString = nodeMajor >= 25 ? (str2) => JSON.stringify(str2) : _asString;
    function noop() {
    }
    function genLog(level, hook) {
      if (!hook) return LOG;
      return function hookWrappedLog(...args) {
        hook.call(this, args, LOG, level);
      };
      function LOG(o, ...n) {
        if (typeof o === "object") {
          let msg = o;
          if (o !== null) {
            if (o.method && o.headers && o.socket) {
              o = mapHttpRequest(o);
            } else if (typeof o.setHeader === "function") {
              o = mapHttpResponse(o);
            }
          }
          let formatParams;
          if (msg === null && n.length === 0) {
            formatParams = [null];
          } else {
            msg = n.shift();
            formatParams = n;
          }
          if (typeof this[msgPrefixSym] === "string" && msg !== void 0 && msg !== null) {
            msg = this[msgPrefixSym] + msg;
          }
          this[writeSym](o, format(msg, formatParams, this[formatOptsSym]), level);
        } else {
          let msg = o === void 0 ? n.shift() : o;
          if (typeof this[msgPrefixSym] === "string" && msg !== void 0 && msg !== null) {
            msg = this[msgPrefixSym] + msg;
          }
          this[writeSym](null, format(msg, n, this[formatOptsSym]), level);
        }
      }
    }
    function _asString(str2) {
      let result2 = "";
      let last = 0;
      let found = false;
      let point = 255;
      const l = str2.length;
      if (l > 100) {
        return JSON.stringify(str2);
      }
      for (var i = 0; i < l && point >= 32; i++) {
        point = str2.charCodeAt(i);
        if (point === 34 || point === 92) {
          result2 += str2.slice(last, i) + "\\";
          last = i;
          found = true;
        }
      }
      if (!found) {
        result2 = str2;
      } else {
        result2 += str2.slice(last);
      }
      return point < 32 ? JSON.stringify(str2) : '"' + result2 + '"';
    }
    function asJson(obj2, msg, num2, time) {
      if (asJsonChan.hasSubscribers === false) {
        return _asJson.call(this, obj2, msg, num2, time);
      }
      const store = { instance: this, arguments };
      return asJsonChan.traceSync(_asJson, store, this, obj2, msg, num2, time);
    }
    function _asJson(obj2, msg, num2, time) {
      const stringify2 = this[stringifySym];
      const stringifySafe = this[stringifySafeSym];
      const stringifiers = this[stringifiersSym];
      const end = this[endSym];
      const chindings = this[chindingsSym];
      const serializers = this[serializersSym];
      const formatters = this[formattersSym];
      const messageKey = this[messageKeySym];
      const errorKey = this[errorKeySym];
      let data = this[lsCacheSym][num2] + time;
      data = data + chindings;
      let value;
      if (formatters.log) {
        obj2 = formatters.log(obj2);
      }
      const wildcardStringifier = stringifiers[wildcardFirstSym];
      let propStr = "";
      for (const key in obj2) {
        value = obj2[key];
        if (Object.prototype.hasOwnProperty.call(obj2, key) && value !== void 0) {
          if (serializers[key]) {
            value = serializers[key](value);
          } else if (key === errorKey && serializers.err) {
            value = serializers.err(value);
          }
          const stringifier = stringifiers[key] || wildcardStringifier;
          switch (typeof value) {
            case "undefined":
            case "function":
              continue;
            case "number":
              if (Number.isFinite(value) === false) {
                value = null;
              }
            // this case explicitly falls through to the next one
            case "boolean":
              if (stringifier) value = stringifier(value);
              break;
            case "string":
              value = (stringifier || asString)(value);
              break;
            default:
              value = (stringifier || stringify2)(value, stringifySafe);
          }
          if (value === void 0) continue;
          const strKey = asString(key);
          propStr += "," + strKey + ":" + value;
        }
      }
      let msgStr = "";
      if (msg !== void 0) {
        value = serializers[messageKey] ? serializers[messageKey](msg) : msg;
        const stringifier = stringifiers[messageKey] || wildcardStringifier;
        switch (typeof value) {
          case "function":
            break;
          case "number":
            if (Number.isFinite(value) === false) {
              value = null;
            }
          // this case explicitly falls through to the next one
          case "boolean":
            if (stringifier) value = stringifier(value);
            msgStr = ',"' + messageKey + '":' + value;
            break;
          case "string":
            value = (stringifier || asString)(value);
            msgStr = ',"' + messageKey + '":' + value;
            break;
          default:
            value = (stringifier || stringify2)(value, stringifySafe);
            msgStr = ',"' + messageKey + '":' + value;
        }
      }
      if (this[nestedKeySym] && propStr) {
        return data + this[nestedKeyStrSym] + propStr.slice(1) + "}" + msgStr + end;
      } else {
        return data + propStr + msgStr + end;
      }
    }
    function asChindings(instance, bindings) {
      let value;
      let data = instance[chindingsSym];
      const stringify2 = instance[stringifySym];
      const stringifySafe = instance[stringifySafeSym];
      const stringifiers = instance[stringifiersSym];
      const wildcardStringifier = stringifiers[wildcardFirstSym];
      const serializers = instance[serializersSym];
      const formatter = instance[formattersSym].bindings;
      bindings = formatter(bindings);
      for (const key in bindings) {
        value = bindings[key];
        const valid = (key.length < 5 || key !== "level" && key !== "serializers" && key !== "formatters" && key !== "customLevels") && bindings.hasOwnProperty(key) && value !== void 0;
        if (valid === true) {
          value = serializers[key] ? serializers[key](value) : value;
          value = (stringifiers[key] || wildcardStringifier || stringify2)(value, stringifySafe);
          if (value === void 0) continue;
          data += "," + asString(key) + ":" + value;
        }
      }
      return data;
    }
    function hasBeenTampered(stream) {
      return stream.write !== stream.constructor.prototype.write;
    }
    function buildSafeSonicBoom(opts) {
      const stream = new SonicBoom(opts);
      stream.on("error", filterBrokenPipe);
      if (!opts.sync && isMainThread) {
        onExit.register(stream, autoEnd);
        stream.on("close", function() {
          onExit.unregister(stream);
        });
      }
      return stream;
      function filterBrokenPipe(err) {
        if (err.code === "EPIPE") {
          stream.write = noop;
          stream.end = noop;
          stream.flushSync = noop;
          stream.destroy = noop;
          return;
        }
        stream.removeListener("error", filterBrokenPipe);
        stream.emit("error", err);
      }
    }
    function autoEnd(stream, eventName) {
      if (stream.destroyed) {
        return;
      }
      if (eventName === "beforeExit") {
        stream.flush();
        stream.on("drain", function() {
          stream.end();
        });
      } else {
        stream.flushSync();
      }
    }
    function createArgsNormalizer(defaultOptions) {
      return function normalizeArgs(instance, caller, opts = {}, stream) {
        if (typeof opts === "string") {
          stream = buildSafeSonicBoom({ dest: opts });
          opts = {};
        } else if (typeof stream === "string") {
          if (opts && opts.transport) {
            throw Error("only one of option.transport or stream can be specified");
          }
          stream = buildSafeSonicBoom({ dest: stream });
        } else if (opts instanceof SonicBoom || opts.writable || opts._writableState) {
          stream = opts;
          opts = {};
        } else if (opts.transport) {
          if (opts.transport instanceof SonicBoom || opts.transport.writable || opts.transport._writableState) {
            throw Error("option.transport do not allow stream, please pass to option directly. e.g. pino(transport)");
          }
          if (opts.transport.targets && opts.transport.targets.length && opts.formatters && typeof opts.formatters.level === "function") {
            throw Error("option.transport.targets do not allow custom level formatters");
          }
          let customLevels;
          if (opts.customLevels) {
            customLevels = opts.useOnlyCustomLevels ? opts.customLevels : Object.assign({}, opts.levels, opts.customLevels);
          }
          stream = transport({ caller, ...opts.transport, levels: customLevels });
        }
        opts = Object.assign({}, defaultOptions, opts);
        opts.serializers = Object.assign(/* @__PURE__ */ Object.create(null), defaultOptions.serializers, opts.serializers);
        opts.formatters = Object.assign({}, defaultOptions.formatters, opts.formatters);
        if (opts.prettyPrint) {
          throw new Error("prettyPrint option is no longer supported, see the pino-pretty package (https://github.com/pinojs/pino-pretty)");
        }
        const { enabled, onChild } = opts;
        if (enabled === false) opts.level = "silent";
        if (!onChild) opts.onChild = noop;
        if (!stream) {
          if (!hasBeenTampered(process.stdout)) {
            stream = buildSafeSonicBoom({ fd: process.stdout.fd || 1 });
          } else {
            stream = process.stdout;
          }
        }
        return { opts, stream };
      };
    }
    function stringify(obj2, stringifySafeFn) {
      try {
        return JSON.stringify(obj2);
      } catch (_) {
        try {
          const stringify2 = stringifySafeFn || this[stringifySafeSym];
          return stringify2(obj2);
        } catch (_2) {
          return '"[unable to serialize, circular reference is too complex to analyze]"';
        }
      }
    }
    function buildFormatters(level, bindings, log) {
      return {
        level,
        bindings,
        log
      };
    }
    function normalizeDestFileDescriptor(destination) {
      const fd = Number(destination);
      if (typeof destination === "string" && Number.isFinite(fd)) {
        return fd;
      }
      if (destination === void 0) {
        return 1;
      }
      return destination;
    }
    module.exports = {
      noop,
      buildSafeSonicBoom,
      asChindings,
      asJson,
      genLog,
      createArgsNormalizer,
      stringify,
      buildFormatters,
      normalizeDestFileDescriptor
    };
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/constants.js
var require_constants2 = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/constants.js"(exports, module) {
    var DEFAULT_LEVELS = {
      trace: 10,
      debug: 20,
      info: 30,
      warn: 40,
      error: 50,
      fatal: 60
    };
    var SORTING_ORDER = {
      ASC: "ASC",
      DESC: "DESC"
    };
    module.exports = {
      DEFAULT_LEVELS,
      SORTING_ORDER
    };
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/levels.js
var require_levels = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/levels.js"(exports, module) {
    "use strict";
    var {
      lsCacheSym,
      levelValSym,
      useOnlyCustomLevelsSym,
      streamSym,
      formattersSym,
      hooksSym,
      levelCompSym
    } = require_symbols();
    var { noop, genLog } = require_tools();
    var { DEFAULT_LEVELS, SORTING_ORDER } = require_constants2();
    var levelMethods = {
      fatal: (hook) => {
        const logFatal = genLog(DEFAULT_LEVELS.fatal, hook);
        return function(...args) {
          const stream = this[streamSym];
          logFatal.call(this, ...args);
          if (typeof stream.flushSync === "function") {
            try {
              stream.flushSync();
            } catch (e) {
            }
          }
        };
      },
      error: (hook) => genLog(DEFAULT_LEVELS.error, hook),
      warn: (hook) => genLog(DEFAULT_LEVELS.warn, hook),
      info: (hook) => genLog(DEFAULT_LEVELS.info, hook),
      debug: (hook) => genLog(DEFAULT_LEVELS.debug, hook),
      trace: (hook) => genLog(DEFAULT_LEVELS.trace, hook)
    };
    var nums = Object.keys(DEFAULT_LEVELS).reduce((o, k) => {
      o[DEFAULT_LEVELS[k]] = k;
      return o;
    }, {});
    var initialLsCache = Object.keys(nums).reduce((o, k) => {
      o[k] = '{"level":' + Number(k);
      return o;
    }, {});
    function genLsCache(instance) {
      const formatter = instance[formattersSym].level;
      const { labels } = instance.levels;
      const cache = {};
      for (const label in labels) {
        const level = formatter(labels[label], Number(label));
        cache[label] = JSON.stringify(level).slice(0, -1);
      }
      instance[lsCacheSym] = cache;
      return instance;
    }
    function isStandardLevel(level, useOnlyCustomLevels) {
      if (useOnlyCustomLevels) {
        return false;
      }
      switch (level) {
        case "fatal":
        case "error":
        case "warn":
        case "info":
        case "debug":
        case "trace":
          return true;
        default:
          return false;
      }
    }
    function setLevel(level) {
      const { labels, values } = this.levels;
      if (typeof level === "number") {
        if (labels[level] === void 0) throw Error("unknown level value" + level);
        level = labels[level];
      }
      if (values[level] === void 0) throw Error("unknown level " + level);
      const preLevelVal = this[levelValSym];
      const levelVal = this[levelValSym] = values[level];
      const useOnlyCustomLevelsVal = this[useOnlyCustomLevelsSym];
      const levelComparison = this[levelCompSym];
      const hook = this[hooksSym].logMethod;
      for (const key in values) {
        if (levelComparison(values[key], levelVal) === false) {
          this[key] = noop;
          continue;
        }
        this[key] = isStandardLevel(key, useOnlyCustomLevelsVal) ? levelMethods[key](hook) : genLog(values[key], hook);
      }
      this.emit(
        "level-change",
        level,
        levelVal,
        labels[preLevelVal],
        preLevelVal,
        this
      );
    }
    function getLevel(level) {
      const { levels, levelVal } = this;
      return levels && levels.labels ? levels.labels[levelVal] : "";
    }
    function isLevelEnabled(logLevel) {
      const { values } = this.levels;
      const logLevelVal = values[logLevel];
      return logLevelVal !== void 0 && this[levelCompSym](logLevelVal, this[levelValSym]);
    }
    function compareLevel(direction, current, expected) {
      if (direction === SORTING_ORDER.DESC) {
        return current <= expected;
      }
      return current >= expected;
    }
    function genLevelComparison(levelComparison) {
      if (typeof levelComparison === "string") {
        return compareLevel.bind(null, levelComparison);
      }
      return levelComparison;
    }
    function mappings(customLevels = null, useOnlyCustomLevels = false) {
      const customNums = customLevels ? Object.keys(customLevels).reduce((o, k) => {
        o[customLevels[k]] = k;
        return o;
      }, {}) : null;
      const labels = Object.assign(
        Object.create(Object.prototype, { Infinity: { value: "silent" } }),
        useOnlyCustomLevels ? null : nums,
        customNums
      );
      const values = Object.assign(
        Object.create(Object.prototype, { silent: { value: Infinity } }),
        useOnlyCustomLevels ? null : DEFAULT_LEVELS,
        customLevels
      );
      return { labels, values };
    }
    function assertDefaultLevelFound(defaultLevel, customLevels, useOnlyCustomLevels) {
      if (typeof defaultLevel === "number") {
        const values = [].concat(
          Object.keys(customLevels || {}).map((key) => customLevels[key]),
          useOnlyCustomLevels ? [] : Object.keys(nums).map((level) => +level),
          Infinity
        );
        if (!values.includes(defaultLevel)) {
          throw Error(`default level:${defaultLevel} must be included in custom levels`);
        }
        return;
      }
      const labels = Object.assign(
        Object.create(Object.prototype, { silent: { value: Infinity } }),
        useOnlyCustomLevels ? null : DEFAULT_LEVELS,
        customLevels
      );
      if (!(defaultLevel in labels)) {
        throw Error(`default level:${defaultLevel} must be included in custom levels`);
      }
    }
    function assertNoLevelCollisions(levels, customLevels) {
      const { labels, values } = levels;
      for (const k in customLevels) {
        if (k in values) {
          throw Error("levels cannot be overridden");
        }
        if (customLevels[k] in labels) {
          throw Error("pre-existing level values cannot be used for new levels");
        }
      }
    }
    function assertLevelComparison(levelComparison) {
      if (typeof levelComparison === "function") {
        return;
      }
      if (typeof levelComparison === "string" && Object.values(SORTING_ORDER).includes(levelComparison)) {
        return;
      }
      throw new Error('Levels comparison should be one of "ASC", "DESC" or "function" type');
    }
    module.exports = {
      initialLsCache,
      genLsCache,
      levelMethods,
      getLevel,
      setLevel,
      isLevelEnabled,
      mappings,
      assertNoLevelCollisions,
      assertDefaultLevelFound,
      genLevelComparison,
      assertLevelComparison
    };
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/meta.js
var require_meta = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/meta.js"(exports, module) {
    "use strict";
    module.exports = { version: "10.4.0" };
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/proto.js
var require_proto = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/proto.js"(exports, module) {
    "use strict";
    var { EventEmitter } = __require("node:events");
    var {
      lsCacheSym,
      levelValSym,
      setLevelSym,
      getLevelSym,
      chindingsSym,
      mixinSym,
      asJsonSym,
      writeSym,
      mixinMergeStrategySym,
      timeSym,
      timeSliceIndexSym,
      streamSym,
      serializersSym,
      formattersSym,
      errorKeySym,
      messageKeySym,
      useOnlyCustomLevelsSym,
      needsMetadataGsym,
      redactFmtSym,
      stringifySym,
      formatOptsSym,
      stringifiersSym,
      msgPrefixSym,
      hooksSym
    } = require_symbols();
    var {
      getLevel,
      setLevel,
      isLevelEnabled,
      mappings,
      initialLsCache,
      genLsCache,
      assertNoLevelCollisions
    } = require_levels();
    var {
      asChindings,
      asJson,
      buildFormatters,
      stringify,
      noop
    } = require_tools();
    var {
      version
    } = require_meta();
    var redaction = require_redaction();
    var constructor = class Pino {
    };
    var prototype = {
      constructor,
      child,
      bindings,
      setBindings,
      flush,
      isLevelEnabled,
      version,
      get level() {
        return this[getLevelSym]();
      },
      set level(lvl) {
        this[setLevelSym](lvl);
      },
      get levelVal() {
        return this[levelValSym];
      },
      set levelVal(n) {
        throw Error("levelVal is read-only");
      },
      get msgPrefix() {
        return this[msgPrefixSym];
      },
      get [Symbol.toStringTag]() {
        return "Pino";
      },
      [lsCacheSym]: initialLsCache,
      [writeSym]: write,
      [asJsonSym]: asJson,
      [getLevelSym]: getLevel,
      [setLevelSym]: setLevel
    };
    Object.setPrototypeOf(prototype, EventEmitter.prototype);
    module.exports = function() {
      return Object.create(prototype);
    };
    var resetChildingsFormatter = (bindings2) => bindings2;
    function child(bindings2, options) {
      if (!bindings2) {
        throw Error("missing bindings for child Pino");
      }
      const serializers = this[serializersSym];
      const formatters = this[formattersSym];
      const instance = Object.create(this);
      if (options == null) {
        if (instance[formattersSym].bindings !== resetChildingsFormatter) {
          instance[formattersSym] = buildFormatters(
            formatters.level,
            resetChildingsFormatter,
            formatters.log
          );
        }
        instance[chindingsSym] = asChindings(instance, bindings2);
        if (this.onChild !== noop) {
          this.onChild(instance);
        }
        return instance;
      }
      if (options.hasOwnProperty("serializers") === true) {
        instance[serializersSym] = /* @__PURE__ */ Object.create(null);
        for (const k in serializers) {
          instance[serializersSym][k] = serializers[k];
        }
        const parentSymbols = Object.getOwnPropertySymbols(serializers);
        for (var i = 0; i < parentSymbols.length; i++) {
          const ks = parentSymbols[i];
          instance[serializersSym][ks] = serializers[ks];
        }
        for (const bk in options.serializers) {
          instance[serializersSym][bk] = options.serializers[bk];
        }
        const bindingsSymbols = Object.getOwnPropertySymbols(options.serializers);
        for (var bi = 0; bi < bindingsSymbols.length; bi++) {
          const bks = bindingsSymbols[bi];
          instance[serializersSym][bks] = options.serializers[bks];
        }
      } else instance[serializersSym] = serializers;
      if (options.hasOwnProperty("formatters")) {
        const { level, bindings: chindings, log } = options.formatters;
        instance[formattersSym] = buildFormatters(
          level || formatters.level,
          chindings || resetChildingsFormatter,
          log || formatters.log
        );
      } else {
        instance[formattersSym] = buildFormatters(
          formatters.level,
          resetChildingsFormatter,
          formatters.log
        );
      }
      if (options.hasOwnProperty("customLevels") === true) {
        assertNoLevelCollisions(this.levels, options.customLevels);
        instance.levels = mappings(options.customLevels, instance[useOnlyCustomLevelsSym]);
        genLsCache(instance);
      }
      if (typeof options.redact === "object" && options.redact !== null || Array.isArray(options.redact)) {
        instance.redact = options.redact;
        const stringifiers = redaction(instance.redact, stringify);
        const formatOpts = { stringify: stringifiers[redactFmtSym] };
        instance[stringifySym] = stringify;
        instance[stringifiersSym] = stringifiers;
        instance[formatOptsSym] = formatOpts;
      }
      if (typeof options.msgPrefix === "string") {
        instance[msgPrefixSym] = (this[msgPrefixSym] || "") + options.msgPrefix;
      }
      instance[chindingsSym] = asChindings(instance, bindings2);
      if (options.level !== void 0 && options.level !== this.level || options.hasOwnProperty("customLevels")) {
        const childLevel = options.level || this.level;
        instance[setLevelSym](childLevel);
      }
      this.onChild(instance);
      return instance;
    }
    function bindings() {
      const chindings = this[chindingsSym];
      const chindingsJson = `{${chindings.substr(1)}}`;
      const bindingsFromJson = JSON.parse(chindingsJson);
      delete bindingsFromJson.pid;
      delete bindingsFromJson.hostname;
      return bindingsFromJson;
    }
    function setBindings(newBindings) {
      const chindings = asChindings(this, newBindings);
      this[chindingsSym] = chindings;
    }
    function defaultMixinMergeStrategy(mergeObject, mixinObject) {
      return Object.assign(mixinObject, mergeObject);
    }
    function write(_obj, msg, num2) {
      const t = this[timeSym]();
      const mixin = this[mixinSym];
      const errorKey = this[errorKeySym];
      const messageKey = this[messageKeySym];
      const mixinMergeStrategy = this[mixinMergeStrategySym] || defaultMixinMergeStrategy;
      let obj2;
      const streamWriteHook = this[hooksSym].streamWrite;
      if (_obj === void 0 || _obj === null) {
        obj2 = {};
      } else if (_obj instanceof Error) {
        obj2 = { [errorKey]: _obj };
        if (msg === void 0) {
          msg = _obj.message;
        }
      } else {
        obj2 = _obj;
        if (msg === void 0 && _obj[messageKey] === void 0 && _obj[errorKey]) {
          msg = _obj[errorKey].message;
        }
      }
      if (mixin) {
        obj2 = mixinMergeStrategy(obj2, mixin(obj2, num2, this));
      }
      const s = this[asJsonSym](obj2, msg, num2, t);
      const stream = this[streamSym];
      if (stream[needsMetadataGsym] === true) {
        stream.lastLevel = num2;
        stream.lastObj = obj2;
        stream.lastMsg = msg;
        stream.lastTime = t.slice(this[timeSliceIndexSym]);
        stream.lastLogger = this;
      }
      stream.write(streamWriteHook ? streamWriteHook(s) : s);
    }
    function flush(cb) {
      if (cb != null && typeof cb !== "function") {
        throw Error("callback must be a function");
      }
      const stream = this[streamSym];
      if (typeof stream.flush === "function") {
        stream.flush(cb || noop);
      } else if (cb) cb();
    }
  }
});

// ../../node_modules/.pnpm/safe-stable-stringify@2.5.0/node_modules/safe-stable-stringify/index.js
var require_safe_stable_stringify = __commonJS({
  "../../node_modules/.pnpm/safe-stable-stringify@2.5.0/node_modules/safe-stable-stringify/index.js"(exports, module) {
    "use strict";
    var { hasOwnProperty } = Object.prototype;
    var stringify = configure();
    stringify.configure = configure;
    stringify.stringify = stringify;
    stringify.default = stringify;
    exports.stringify = stringify;
    exports.configure = configure;
    module.exports = stringify;
    var strEscapeSequencesRegExp = /[\u0000-\u001f\u0022\u005c\ud800-\udfff]/;
    function strEscape(str2) {
      if (str2.length < 5e3 && !strEscapeSequencesRegExp.test(str2)) {
        return `"${str2}"`;
      }
      return JSON.stringify(str2);
    }
    function sort(array, comparator) {
      if (array.length > 200 || comparator) {
        return array.sort(comparator);
      }
      for (let i = 1; i < array.length; i++) {
        const currentValue = array[i];
        let position = i;
        while (position !== 0 && array[position - 1] > currentValue) {
          array[position] = array[position - 1];
          position--;
        }
        array[position] = currentValue;
      }
      return array;
    }
    var typedArrayPrototypeGetSymbolToStringTag = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(
        Object.getPrototypeOf(
          new Int8Array()
        )
      ),
      Symbol.toStringTag
    ).get;
    function isTypedArrayWithEntries(value) {
      return typedArrayPrototypeGetSymbolToStringTag.call(value) !== void 0 && value.length !== 0;
    }
    function stringifyTypedArray(array, separator, maximumBreadth) {
      if (array.length < maximumBreadth) {
        maximumBreadth = array.length;
      }
      const whitespace = separator === "," ? "" : " ";
      let res = `"0":${whitespace}${array[0]}`;
      for (let i = 1; i < maximumBreadth; i++) {
        res += `${separator}"${i}":${whitespace}${array[i]}`;
      }
      return res;
    }
    function getCircularValueOption(options) {
      if (hasOwnProperty.call(options, "circularValue")) {
        const circularValue = options.circularValue;
        if (typeof circularValue === "string") {
          return `"${circularValue}"`;
        }
        if (circularValue == null) {
          return circularValue;
        }
        if (circularValue === Error || circularValue === TypeError) {
          return {
            toString() {
              throw new TypeError("Converting circular structure to JSON");
            }
          };
        }
        throw new TypeError('The "circularValue" argument must be of type string or the value null or undefined');
      }
      return '"[Circular]"';
    }
    function getDeterministicOption(options) {
      let value;
      if (hasOwnProperty.call(options, "deterministic")) {
        value = options.deterministic;
        if (typeof value !== "boolean" && typeof value !== "function") {
          throw new TypeError('The "deterministic" argument must be of type boolean or comparator function');
        }
      }
      return value === void 0 ? true : value;
    }
    function getBooleanOption(options, key) {
      let value;
      if (hasOwnProperty.call(options, key)) {
        value = options[key];
        if (typeof value !== "boolean") {
          throw new TypeError(`The "${key}" argument must be of type boolean`);
        }
      }
      return value === void 0 ? true : value;
    }
    function getPositiveIntegerOption(options, key) {
      let value;
      if (hasOwnProperty.call(options, key)) {
        value = options[key];
        if (typeof value !== "number") {
          throw new TypeError(`The "${key}" argument must be of type number`);
        }
        if (!Number.isInteger(value)) {
          throw new TypeError(`The "${key}" argument must be an integer`);
        }
        if (value < 1) {
          throw new RangeError(`The "${key}" argument must be >= 1`);
        }
      }
      return value === void 0 ? Infinity : value;
    }
    function getItemCount(number) {
      if (number === 1) {
        return "1 item";
      }
      return `${number} items`;
    }
    function getUniqueReplacerSet(replacerArray) {
      const replacerSet = /* @__PURE__ */ new Set();
      for (const value of replacerArray) {
        if (typeof value === "string" || typeof value === "number") {
          replacerSet.add(String(value));
        }
      }
      return replacerSet;
    }
    function getStrictOption(options) {
      if (hasOwnProperty.call(options, "strict")) {
        const value = options.strict;
        if (typeof value !== "boolean") {
          throw new TypeError('The "strict" argument must be of type boolean');
        }
        if (value) {
          return (value2) => {
            let message = `Object can not safely be stringified. Received type ${typeof value2}`;
            if (typeof value2 !== "function") message += ` (${value2.toString()})`;
            throw new Error(message);
          };
        }
      }
    }
    function configure(options) {
      options = { ...options };
      const fail = getStrictOption(options);
      if (fail) {
        if (options.bigint === void 0) {
          options.bigint = false;
        }
        if (!("circularValue" in options)) {
          options.circularValue = Error;
        }
      }
      const circularValue = getCircularValueOption(options);
      const bigint = getBooleanOption(options, "bigint");
      const deterministic = getDeterministicOption(options);
      const comparator = typeof deterministic === "function" ? deterministic : void 0;
      const maximumDepth = getPositiveIntegerOption(options, "maximumDepth");
      const maximumBreadth = getPositiveIntegerOption(options, "maximumBreadth");
      function stringifyFnReplacer(key, parent, stack, replacer, spacer, indentation) {
        let value = parent[key];
        if (typeof value === "object" && value !== null && typeof value.toJSON === "function") {
          value = value.toJSON(key);
        }
        value = replacer.call(parent, key, value);
        switch (typeof value) {
          case "string":
            return strEscape(value);
          case "object": {
            if (value === null) {
              return "null";
            }
            if (stack.indexOf(value) !== -1) {
              return circularValue;
            }
            let res = "";
            let join3 = ",";
            const originalIndentation = indentation;
            if (Array.isArray(value)) {
              if (value.length === 0) {
                return "[]";
              }
              if (maximumDepth < stack.length + 1) {
                return '"[Array]"';
              }
              stack.push(value);
              if (spacer !== "") {
                indentation += spacer;
                res += `
${indentation}`;
                join3 = `,
${indentation}`;
              }
              const maximumValuesToStringify = Math.min(value.length, maximumBreadth);
              let i = 0;
              for (; i < maximumValuesToStringify - 1; i++) {
                const tmp2 = stringifyFnReplacer(String(i), value, stack, replacer, spacer, indentation);
                res += tmp2 !== void 0 ? tmp2 : "null";
                res += join3;
              }
              const tmp = stringifyFnReplacer(String(i), value, stack, replacer, spacer, indentation);
              res += tmp !== void 0 ? tmp : "null";
              if (value.length - 1 > maximumBreadth) {
                const removedKeys = value.length - maximumBreadth - 1;
                res += `${join3}"... ${getItemCount(removedKeys)} not stringified"`;
              }
              if (spacer !== "") {
                res += `
${originalIndentation}`;
              }
              stack.pop();
              return `[${res}]`;
            }
            let keys = Object.keys(value);
            const keyLength = keys.length;
            if (keyLength === 0) {
              return "{}";
            }
            if (maximumDepth < stack.length + 1) {
              return '"[Object]"';
            }
            let whitespace = "";
            let separator = "";
            if (spacer !== "") {
              indentation += spacer;
              join3 = `,
${indentation}`;
              whitespace = " ";
            }
            const maximumPropertiesToStringify = Math.min(keyLength, maximumBreadth);
            if (deterministic && !isTypedArrayWithEntries(value)) {
              keys = sort(keys, comparator);
            }
            stack.push(value);
            for (let i = 0; i < maximumPropertiesToStringify; i++) {
              const key2 = keys[i];
              const tmp = stringifyFnReplacer(key2, value, stack, replacer, spacer, indentation);
              if (tmp !== void 0) {
                res += `${separator}${strEscape(key2)}:${whitespace}${tmp}`;
                separator = join3;
              }
            }
            if (keyLength > maximumBreadth) {
              const removedKeys = keyLength - maximumBreadth;
              res += `${separator}"...":${whitespace}"${getItemCount(removedKeys)} not stringified"`;
              separator = join3;
            }
            if (spacer !== "" && separator.length > 1) {
              res = `
${indentation}${res}
${originalIndentation}`;
            }
            stack.pop();
            return `{${res}}`;
          }
          case "number":
            return isFinite(value) ? String(value) : fail ? fail(value) : "null";
          case "boolean":
            return value === true ? "true" : "false";
          case "undefined":
            return void 0;
          case "bigint":
            if (bigint) {
              return String(value);
            }
          // fallthrough
          default:
            return fail ? fail(value) : void 0;
        }
      }
      function stringifyArrayReplacer(key, value, stack, replacer, spacer, indentation) {
        if (typeof value === "object" && value !== null && typeof value.toJSON === "function") {
          value = value.toJSON(key);
        }
        switch (typeof value) {
          case "string":
            return strEscape(value);
          case "object": {
            if (value === null) {
              return "null";
            }
            if (stack.indexOf(value) !== -1) {
              return circularValue;
            }
            const originalIndentation = indentation;
            let res = "";
            let join3 = ",";
            if (Array.isArray(value)) {
              if (value.length === 0) {
                return "[]";
              }
              if (maximumDepth < stack.length + 1) {
                return '"[Array]"';
              }
              stack.push(value);
              if (spacer !== "") {
                indentation += spacer;
                res += `
${indentation}`;
                join3 = `,
${indentation}`;
              }
              const maximumValuesToStringify = Math.min(value.length, maximumBreadth);
              let i = 0;
              for (; i < maximumValuesToStringify - 1; i++) {
                const tmp2 = stringifyArrayReplacer(String(i), value[i], stack, replacer, spacer, indentation);
                res += tmp2 !== void 0 ? tmp2 : "null";
                res += join3;
              }
              const tmp = stringifyArrayReplacer(String(i), value[i], stack, replacer, spacer, indentation);
              res += tmp !== void 0 ? tmp : "null";
              if (value.length - 1 > maximumBreadth) {
                const removedKeys = value.length - maximumBreadth - 1;
                res += `${join3}"... ${getItemCount(removedKeys)} not stringified"`;
              }
              if (spacer !== "") {
                res += `
${originalIndentation}`;
              }
              stack.pop();
              return `[${res}]`;
            }
            stack.push(value);
            let whitespace = "";
            if (spacer !== "") {
              indentation += spacer;
              join3 = `,
${indentation}`;
              whitespace = " ";
            }
            let separator = "";
            for (const key2 of replacer) {
              const tmp = stringifyArrayReplacer(key2, value[key2], stack, replacer, spacer, indentation);
              if (tmp !== void 0) {
                res += `${separator}${strEscape(key2)}:${whitespace}${tmp}`;
                separator = join3;
              }
            }
            if (spacer !== "" && separator.length > 1) {
              res = `
${indentation}${res}
${originalIndentation}`;
            }
            stack.pop();
            return `{${res}}`;
          }
          case "number":
            return isFinite(value) ? String(value) : fail ? fail(value) : "null";
          case "boolean":
            return value === true ? "true" : "false";
          case "undefined":
            return void 0;
          case "bigint":
            if (bigint) {
              return String(value);
            }
          // fallthrough
          default:
            return fail ? fail(value) : void 0;
        }
      }
      function stringifyIndent(key, value, stack, spacer, indentation) {
        switch (typeof value) {
          case "string":
            return strEscape(value);
          case "object": {
            if (value === null) {
              return "null";
            }
            if (typeof value.toJSON === "function") {
              value = value.toJSON(key);
              if (typeof value !== "object") {
                return stringifyIndent(key, value, stack, spacer, indentation);
              }
              if (value === null) {
                return "null";
              }
            }
            if (stack.indexOf(value) !== -1) {
              return circularValue;
            }
            const originalIndentation = indentation;
            if (Array.isArray(value)) {
              if (value.length === 0) {
                return "[]";
              }
              if (maximumDepth < stack.length + 1) {
                return '"[Array]"';
              }
              stack.push(value);
              indentation += spacer;
              let res2 = `
${indentation}`;
              const join4 = `,
${indentation}`;
              const maximumValuesToStringify = Math.min(value.length, maximumBreadth);
              let i = 0;
              for (; i < maximumValuesToStringify - 1; i++) {
                const tmp2 = stringifyIndent(String(i), value[i], stack, spacer, indentation);
                res2 += tmp2 !== void 0 ? tmp2 : "null";
                res2 += join4;
              }
              const tmp = stringifyIndent(String(i), value[i], stack, spacer, indentation);
              res2 += tmp !== void 0 ? tmp : "null";
              if (value.length - 1 > maximumBreadth) {
                const removedKeys = value.length - maximumBreadth - 1;
                res2 += `${join4}"... ${getItemCount(removedKeys)} not stringified"`;
              }
              res2 += `
${originalIndentation}`;
              stack.pop();
              return `[${res2}]`;
            }
            let keys = Object.keys(value);
            const keyLength = keys.length;
            if (keyLength === 0) {
              return "{}";
            }
            if (maximumDepth < stack.length + 1) {
              return '"[Object]"';
            }
            indentation += spacer;
            const join3 = `,
${indentation}`;
            let res = "";
            let separator = "";
            let maximumPropertiesToStringify = Math.min(keyLength, maximumBreadth);
            if (isTypedArrayWithEntries(value)) {
              res += stringifyTypedArray(value, join3, maximumBreadth);
              keys = keys.slice(value.length);
              maximumPropertiesToStringify -= value.length;
              separator = join3;
            }
            if (deterministic) {
              keys = sort(keys, comparator);
            }
            stack.push(value);
            for (let i = 0; i < maximumPropertiesToStringify; i++) {
              const key2 = keys[i];
              const tmp = stringifyIndent(key2, value[key2], stack, spacer, indentation);
              if (tmp !== void 0) {
                res += `${separator}${strEscape(key2)}: ${tmp}`;
                separator = join3;
              }
            }
            if (keyLength > maximumBreadth) {
              const removedKeys = keyLength - maximumBreadth;
              res += `${separator}"...": "${getItemCount(removedKeys)} not stringified"`;
              separator = join3;
            }
            if (separator !== "") {
              res = `
${indentation}${res}
${originalIndentation}`;
            }
            stack.pop();
            return `{${res}}`;
          }
          case "number":
            return isFinite(value) ? String(value) : fail ? fail(value) : "null";
          case "boolean":
            return value === true ? "true" : "false";
          case "undefined":
            return void 0;
          case "bigint":
            if (bigint) {
              return String(value);
            }
          // fallthrough
          default:
            return fail ? fail(value) : void 0;
        }
      }
      function stringifySimple(key, value, stack) {
        switch (typeof value) {
          case "string":
            return strEscape(value);
          case "object": {
            if (value === null) {
              return "null";
            }
            if (typeof value.toJSON === "function") {
              value = value.toJSON(key);
              if (typeof value !== "object") {
                return stringifySimple(key, value, stack);
              }
              if (value === null) {
                return "null";
              }
            }
            if (stack.indexOf(value) !== -1) {
              return circularValue;
            }
            let res = "";
            const hasLength = value.length !== void 0;
            if (hasLength && Array.isArray(value)) {
              if (value.length === 0) {
                return "[]";
              }
              if (maximumDepth < stack.length + 1) {
                return '"[Array]"';
              }
              stack.push(value);
              const maximumValuesToStringify = Math.min(value.length, maximumBreadth);
              let i = 0;
              for (; i < maximumValuesToStringify - 1; i++) {
                const tmp2 = stringifySimple(String(i), value[i], stack);
                res += tmp2 !== void 0 ? tmp2 : "null";
                res += ",";
              }
              const tmp = stringifySimple(String(i), value[i], stack);
              res += tmp !== void 0 ? tmp : "null";
              if (value.length - 1 > maximumBreadth) {
                const removedKeys = value.length - maximumBreadth - 1;
                res += `,"... ${getItemCount(removedKeys)} not stringified"`;
              }
              stack.pop();
              return `[${res}]`;
            }
            let keys = Object.keys(value);
            const keyLength = keys.length;
            if (keyLength === 0) {
              return "{}";
            }
            if (maximumDepth < stack.length + 1) {
              return '"[Object]"';
            }
            let separator = "";
            let maximumPropertiesToStringify = Math.min(keyLength, maximumBreadth);
            if (hasLength && isTypedArrayWithEntries(value)) {
              res += stringifyTypedArray(value, ",", maximumBreadth);
              keys = keys.slice(value.length);
              maximumPropertiesToStringify -= value.length;
              separator = ",";
            }
            if (deterministic) {
              keys = sort(keys, comparator);
            }
            stack.push(value);
            for (let i = 0; i < maximumPropertiesToStringify; i++) {
              const key2 = keys[i];
              const tmp = stringifySimple(key2, value[key2], stack);
              if (tmp !== void 0) {
                res += `${separator}${strEscape(key2)}:${tmp}`;
                separator = ",";
              }
            }
            if (keyLength > maximumBreadth) {
              const removedKeys = keyLength - maximumBreadth;
              res += `${separator}"...":"${getItemCount(removedKeys)} not stringified"`;
            }
            stack.pop();
            return `{${res}}`;
          }
          case "number":
            return isFinite(value) ? String(value) : fail ? fail(value) : "null";
          case "boolean":
            return value === true ? "true" : "false";
          case "undefined":
            return void 0;
          case "bigint":
            if (bigint) {
              return String(value);
            }
          // fallthrough
          default:
            return fail ? fail(value) : void 0;
        }
      }
      function stringify2(value, replacer, space) {
        if (arguments.length > 1) {
          let spacer = "";
          if (typeof space === "number") {
            spacer = " ".repeat(Math.min(space, 10));
          } else if (typeof space === "string") {
            spacer = space.slice(0, 10);
          }
          if (replacer != null) {
            if (typeof replacer === "function") {
              return stringifyFnReplacer("", { "": value }, [], replacer, spacer, "");
            }
            if (Array.isArray(replacer)) {
              return stringifyArrayReplacer("", value, [], getUniqueReplacerSet(replacer), spacer, "");
            }
          }
          if (spacer.length !== 0) {
            return stringifyIndent("", value, [], spacer, "");
          }
        }
        return stringifySimple("", value, []);
      }
      return stringify2;
    }
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/multistream.js
var require_multistream = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/lib/multistream.js"(exports, module) {
    "use strict";
    var metadata = /* @__PURE__ */ Symbol.for("pino.metadata");
    var { DEFAULT_LEVELS } = require_constants2();
    var DEFAULT_INFO_LEVEL = DEFAULT_LEVELS.info;
    function multistream(streamsArray, opts) {
      streamsArray = streamsArray || [];
      opts = opts || { dedupe: false };
      const streamLevels = Object.create(DEFAULT_LEVELS);
      streamLevels.silent = Infinity;
      if (opts.levels && typeof opts.levels === "object") {
        Object.keys(opts.levels).forEach((i) => {
          streamLevels[i] = opts.levels[i];
        });
      }
      const res = {
        write,
        add,
        remove,
        emit,
        flushSync,
        end,
        minLevel: 0,
        lastId: 0,
        streams: [],
        clone,
        [metadata]: true,
        streamLevels
      };
      if (Array.isArray(streamsArray)) {
        streamsArray.forEach(add, res);
      } else {
        add.call(res, streamsArray);
      }
      streamsArray = null;
      return res;
      function write(data) {
        let dest;
        const level = typeof this.lastLevel === "string" ? (this.streamLevels || streamLevels)[this.lastLevel] : this.lastLevel;
        const { streams } = this;
        let recordedLevel = 0;
        let stream;
        for (let i = initLoopVar(streams.length, opts.dedupe); checkLoopVar(i, streams.length, opts.dedupe); i = adjustLoopVar(i, opts.dedupe)) {
          dest = streams[i];
          if (dest.level <= level) {
            if (recordedLevel !== 0 && recordedLevel !== dest.level) {
              break;
            }
            stream = dest.stream;
            if (stream[metadata]) {
              const { lastTime, lastMsg, lastObj, lastLogger } = this;
              stream.lastLevel = level;
              stream.lastTime = lastTime;
              stream.lastMsg = lastMsg;
              stream.lastObj = lastObj;
              stream.lastLogger = lastLogger;
            }
            stream.write(data);
            if (opts.dedupe) {
              recordedLevel = dest.level;
            }
          } else if (!opts.dedupe) {
            break;
          }
        }
      }
      function emit(...args) {
        for (const { stream } of this.streams) {
          if (typeof stream.emit === "function") {
            stream.emit(...args);
          }
        }
      }
      function flushSync() {
        for (const { stream } of this.streams) {
          if (typeof stream.flushSync === "function") {
            stream.flushSync();
          }
        }
      }
      function add(dest) {
        if (!dest) {
          return this;
        }
        const isStream = typeof dest.write === "function" || dest.stream;
        const stream_ = dest.write ? dest : dest.stream;
        if (!isStream) {
          throw Error("stream object needs to implement either StreamEntry or DestinationStream interface");
        }
        const { streams, streamLevels: streamLevels2 } = this;
        let level;
        if (typeof dest.levelVal === "number") {
          level = dest.levelVal;
        } else if (typeof dest.level === "string") {
          level = streamLevels2[dest.level];
        } else if (typeof dest.level === "number") {
          level = dest.level;
        } else {
          level = DEFAULT_INFO_LEVEL;
        }
        const dest_ = {
          stream: stream_,
          level,
          levelVal: void 0,
          id: ++res.lastId
        };
        streams.unshift(dest_);
        streams.sort(compareByLevel);
        this.minLevel = streams[0].level;
        return this;
      }
      function remove(id) {
        const { streams } = this;
        const index2 = streams.findIndex((s) => s.id === id);
        if (index2 >= 0) {
          streams.splice(index2, 1);
          streams.sort(compareByLevel);
          this.minLevel = streams.length > 0 ? streams[0].level : -1;
        }
        return this;
      }
      function end() {
        for (const { stream } of this.streams) {
          if (typeof stream.flushSync === "function") {
            stream.flushSync();
          }
          stream.end();
        }
      }
      function clone(level) {
        const streams = new Array(this.streams.length);
        for (let i = 0; i < streams.length; i++) {
          streams[i] = {
            level,
            stream: this.streams[i].stream
          };
        }
        return {
          write,
          add,
          remove,
          emit,
          flushSync,
          end,
          minLevel: level,
          streams,
          clone,
          [metadata]: true,
          streamLevels
        };
      }
    }
    function compareByLevel(a, b) {
      return a.level - b.level;
    }
    function initLoopVar(length, dedupe) {
      return dedupe ? length - 1 : 0;
    }
    function adjustLoopVar(i, dedupe) {
      return dedupe ? i - 1 : i + 1;
    }
    function checkLoopVar(i, length, dedupe) {
      return dedupe ? i >= 0 : i < length;
    }
    module.exports = multistream;
  }
});

// ../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/pino.js
var require_pino = __commonJS({
  "../../node_modules/.pnpm/pino@10.4.0/node_modules/pino/pino.js"(exports, module) {
    "use strict";
    var os = __require("node:os");
    var stdSerializers = require_pino_std_serializers();
    var caller = require_caller();
    var redaction = require_redaction();
    var time = require_time();
    var proto = require_proto();
    var symbols = require_symbols();
    var { configure } = require_safe_stable_stringify();
    var { assertDefaultLevelFound, mappings, genLsCache, genLevelComparison, assertLevelComparison } = require_levels();
    var { DEFAULT_LEVELS, SORTING_ORDER } = require_constants2();
    var {
      createArgsNormalizer,
      asChindings,
      buildSafeSonicBoom,
      buildFormatters,
      stringify,
      normalizeDestFileDescriptor,
      noop
    } = require_tools();
    var { version } = require_meta();
    var {
      chindingsSym,
      redactFmtSym,
      serializersSym,
      timeSym,
      timeSliceIndexSym,
      streamSym,
      stringifySym,
      stringifySafeSym,
      stringifiersSym,
      setLevelSym,
      endSym,
      formatOptsSym,
      messageKeySym,
      errorKeySym,
      nestedKeySym,
      mixinSym,
      levelCompSym,
      useOnlyCustomLevelsSym,
      formattersSym,
      hooksSym,
      nestedKeyStrSym,
      mixinMergeStrategySym,
      msgPrefixSym,
      transportUsesMultistreamSym
    } = symbols;
    var { epochTime, nullTime } = time;
    var { pid } = process;
    var hostname = os.hostname();
    var defaultErrorSerializer = stdSerializers.err;
    var defaultOptions = {
      level: "info",
      levelComparison: SORTING_ORDER.ASC,
      levels: DEFAULT_LEVELS,
      messageKey: "msg",
      errorKey: "err",
      nestedKey: null,
      enabled: true,
      base: { pid, hostname },
      serializers: Object.assign(/* @__PURE__ */ Object.create(null), {
        err: defaultErrorSerializer
      }),
      formatters: Object.assign(/* @__PURE__ */ Object.create(null), {
        bindings(bindings) {
          return bindings;
        },
        level(label, number) {
          return { level: number };
        }
      }),
      hooks: {
        logMethod: void 0,
        streamWrite: void 0
      },
      timestamp: epochTime,
      name: void 0,
      redact: null,
      customLevels: null,
      useOnlyCustomLevels: false,
      depthLimit: 5,
      edgeLimit: 100
    };
    var normalize = createArgsNormalizer(defaultOptions);
    var serializers = Object.assign(/* @__PURE__ */ Object.create(null), stdSerializers);
    function pino4(...args) {
      const instance = {};
      const { opts, stream } = normalize(instance, caller(), ...args);
      if (opts.level && typeof opts.level === "string" && DEFAULT_LEVELS[opts.level.toLowerCase()] !== void 0) opts.level = opts.level.toLowerCase();
      const {
        redact,
        crlf,
        serializers: serializers2,
        timestamp,
        messageKey,
        errorKey,
        nestedKey,
        base,
        name,
        level,
        customLevels,
        levelComparison,
        mixin,
        mixinMergeStrategy,
        useOnlyCustomLevels,
        formatters,
        hooks: hooks2,
        depthLimit,
        edgeLimit,
        onChild,
        msgPrefix
      } = opts;
      const stringifySafe = configure({
        maximumDepth: depthLimit,
        maximumBreadth: edgeLimit
      });
      const allFormatters = buildFormatters(
        formatters.level,
        formatters.bindings,
        formatters.log
      );
      const stringifyFn = stringify.bind({
        [stringifySafeSym]: stringifySafe
      });
      const stringifiers = redact ? Object.assign(/* @__PURE__ */ Object.create(null), redaction(redact, stringifyFn)) : /* @__PURE__ */ Object.create(null);
      const formatOpts = redact ? { stringify: stringifiers[redactFmtSym] } : { stringify: stringifyFn };
      const end = "}" + (crlf ? "\r\n" : "\n");
      const coreChindings = asChindings.bind(null, {
        [chindingsSym]: "",
        [serializersSym]: serializers2,
        [stringifiersSym]: stringifiers,
        [stringifySym]: stringify,
        [stringifySafeSym]: stringifySafe,
        [formattersSym]: allFormatters
      });
      let chindings = "";
      if (base !== null) {
        if (name === void 0) {
          chindings = coreChindings(base);
        } else {
          chindings = coreChindings(Object.assign({}, base, { name }));
        }
      }
      const time2 = timestamp instanceof Function ? timestamp : timestamp ? epochTime : nullTime;
      const timeSliceIndex = time2().indexOf(":") + 1;
      if (useOnlyCustomLevels && !customLevels) throw Error("customLevels is required if useOnlyCustomLevels is set true");
      if (mixin && typeof mixin !== "function") throw Error(`Unknown mixin type "${typeof mixin}" - expected "function"`);
      if (msgPrefix && typeof msgPrefix !== "string") throw Error(`Unknown msgPrefix type "${typeof msgPrefix}" - expected "string"`);
      assertDefaultLevelFound(level, customLevels, useOnlyCustomLevels);
      const levels = mappings(customLevels, useOnlyCustomLevels);
      if (stream && stream[transportUsesMultistreamSym] === true) {
        let sampleLabel = typeof level === "string" ? level : void 0;
        if (!sampleLabel || levels[sampleLabel] === void 0) {
          sampleLabel = Object.keys(levels)[0];
        }
        const sampleNumber = levels[sampleLabel];
        let ok = false;
        try {
          const formatted = formatters.level(sampleLabel, sampleNumber);
          ok = formatted && typeof formatted === "object" && formatted.level === sampleNumber;
        } catch {
          ok = false;
        }
        if (!ok) {
          process.emitWarning(
            'custom formatters.level detected with multiple transport targets/pipelines; ensure logs include a numeric "level" field or they may be dropped',
            { code: "PINO_TRANSPORT_MULTI_TARGETS_LEVEL_FORMATTER" }
          );
        }
      }
      if (typeof stream.emit === "function") {
        stream.emit("message", { code: "PINO_CONFIG", config: { levels, messageKey, errorKey } });
      }
      assertLevelComparison(levelComparison);
      const levelCompFunc = genLevelComparison(levelComparison);
      Object.assign(instance, {
        levels,
        [levelCompSym]: levelCompFunc,
        [useOnlyCustomLevelsSym]: useOnlyCustomLevels,
        [streamSym]: stream,
        [timeSym]: time2,
        [timeSliceIndexSym]: timeSliceIndex,
        [stringifySym]: stringify,
        [stringifySafeSym]: stringifySafe,
        [stringifiersSym]: stringifiers,
        [endSym]: end,
        [formatOptsSym]: formatOpts,
        [messageKeySym]: messageKey,
        [errorKeySym]: errorKey,
        [nestedKeySym]: nestedKey,
        // protect against injection
        [nestedKeyStrSym]: nestedKey ? `,${JSON.stringify(nestedKey)}:{` : "",
        [serializersSym]: serializers2,
        [mixinSym]: mixin,
        [mixinMergeStrategySym]: mixinMergeStrategy,
        [chindingsSym]: chindings,
        [formattersSym]: allFormatters,
        [hooksSym]: hooks2,
        silent: noop,
        onChild,
        [msgPrefixSym]: msgPrefix
      });
      Object.setPrototypeOf(instance, proto());
      genLsCache(instance);
      instance[setLevelSym](level);
      return instance;
    }
    module.exports = pino4;
    module.exports.destination = (dest = process.stdout.fd) => {
      if (typeof dest === "object") {
        dest.dest = normalizeDestFileDescriptor(dest.dest || process.stdout.fd);
        return buildSafeSonicBoom(dest);
      } else {
        return buildSafeSonicBoom({ dest: normalizeDestFileDescriptor(dest), minLength: 0 });
      }
    };
    module.exports.transport = require_transport();
    module.exports.multistream = require_multistream();
    module.exports.levels = mappings();
    module.exports.stdSerializers = serializers;
    module.exports.stdTimeFunctions = Object.assign({}, time);
    module.exports.symbols = symbols;
    module.exports.version = version;
    module.exports.default = pino4;
    module.exports.pino = pino4;
  }
});

// src/commands/approve.ts
import { homedir, userInfo } from "node:os";
import { join as join2 } from "node:path";
import { createInterface } from "node:readline/promises";

// ../core/src/approvals.ts
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
var APPROVAL_TTL_MS = 30 * 6e4;
var ApprovalError = class extends Error {
};
var ApprovalStore = class {
  #path;
  #now;
  constructor(path, now = Date.now) {
    this.#path = path;
    this.#now = now;
  }
  #read() {
    return existsSync(this.#path) ? JSON.parse(readFileSync(this.#path, "utf8")) : {};
  }
  #write(all2) {
    mkdirSync(dirname(this.#path), { recursive: true });
    const tmp = `${this.#path}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(all2, null, 2), { mode: 384 });
    renameSync(tmp, this.#path);
  }
  create(input) {
    if (input.action === "complete" && !input.rollout)
      throw new ApprovalError("complete needs a rollout decision");
    const all2 = this.#read();
    const now = this.#now();
    const req = {
      ...input,
      id: randomBytes(9).toString("base64url"),
      createdAt: now,
      expiresAt: now + APPROVAL_TTL_MS
    };
    all2[req.id] = req;
    this.#write(all2);
    return req;
  }
  get(id) {
    return this.#read()[id] ?? null;
  }
  pending() {
    const now = this.#now();
    return Object.values(this.#read()).filter((r) => !r.approvedAt && !r.usedAt && r.expiresAt > now);
  }
  approve(id, approvedBy) {
    const all2 = this.#read();
    const req = all2[id];
    if (!req) throw new ApprovalError(`no request ${id}`);
    if (req.expiresAt <= this.#now()) throw new ApprovalError("request expired; ask again");
    if (req.usedAt) throw new ApprovalError("request already executed");
    req.approvedBy = approvedBy;
    req.approvedAt = this.#now();
    this.#write(all2);
    return req;
  }
  /**
   * Take an approved request for execution, exactly once, and only for the experiment and action it
   * was approved for. Throws with the reason otherwise.
   */
  consume(id, expect) {
    const all2 = this.#read();
    const req = all2[id];
    if (!req) throw new ApprovalError(`no request ${id}`);
    if (!req.approvedAt) throw new ApprovalError("not approved by a person yet");
    if (req.usedAt) throw new ApprovalError("this approval was already used");
    if (req.expiresAt <= this.#now()) throw new ApprovalError("approval expired; ask again");
    if (req.envKey !== expect.envKey || req.experimentId !== expect.experimentId || req.action !== expect.action)
      throw new ApprovalError("approval was given for a different experiment or action");
    req.usedAt = this.#now();
    this.#write(all2);
    return req;
  }
  record(id, outcome) {
    const all2 = this.#read();
    const req = all2[id];
    if (req) {
      req.outcome = outcome;
      this.#write(all2);
    }
  }
};

// ../core/src/checks/index.ts
import { relative } from "node:path";

// ../core/src/stats/normal.ts
var SQRT_PI = Math.sqrt(Math.PI);
function erfSeries(x) {
  let term = x;
  let sum = x;
  const x2 = x * x;
  for (let n = 1; n < 200; n++) {
    term *= -x2 / n;
    const add = term / (2 * n + 1);
    sum += add;
    if (Math.abs(add) < 1e-17 * Math.abs(sum)) break;
  }
  return 2 / SQRT_PI * sum;
}
function erfcContinuedFraction(x) {
  const tiny = 1e-300;
  let f = x;
  let c = x;
  let d = 0;
  for (let k = 1; k < 500; k++) {
    const a = k / 2;
    d = x + a * d;
    d = Math.abs(d) < tiny ? tiny : d;
    c = x + a / c;
    c = Math.abs(c) < tiny ? tiny : c;
    d = 1 / d;
    const delta = c * d;
    f *= delta;
    if (Math.abs(delta - 1) < 1e-16) break;
  }
  return Math.exp(-x * x) / SQRT_PI / f;
}
function erfc(x) {
  if (x < 0) return 2 - erfc(-x);
  if (x < 3) return 1 - erfSeries(x);
  return erfcContinuedFraction(x);
}
function normalCdf(z) {
  return 0.5 * erfc(-z / Math.SQRT2);
}
function normalQuantile(p) {
  if (p <= 0 || p >= 1) throw new RangeError(`p must be in (0, 1), got ${p}`);
  const a = [
    -39.69683028665376,
    220.9460984245205,
    -275.9285104469687,
    138.357751867269,
    -30.66479806614716,
    2.506628277459239
  ];
  const b = [
    -54.47609879822406,
    161.5858368580409,
    -155.6989798598866,
    66.80131188771972,
    -13.28068155288572
  ];
  const c = [
    -0.007784894002430293,
    -0.3223964580411365,
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783
  ];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const low = 0.02425;
  const at = (arr2, i) => arr2[i];
  if (p < low) {
    const q2 = Math.sqrt(-2 * Math.log(p));
    return (((((at(c, 0) * q2 + at(c, 1)) * q2 + at(c, 2)) * q2 + at(c, 3)) * q2 + at(c, 4)) * q2 + at(c, 5)) / ((((at(d, 0) * q2 + at(d, 1)) * q2 + at(d, 2)) * q2 + at(d, 3)) * q2 + 1);
  }
  if (p > 1 - low) return -normalQuantile(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return (((((at(a, 0) * r + at(a, 1)) * r + at(a, 2)) * r + at(a, 3)) * r + at(a, 4)) * r + at(a, 5)) * q / (((((at(b, 0) * r + at(b, 1)) * r + at(b, 2)) * r + at(b, 3)) * r + at(b, 4)) * r + 1);
}

// ../core/src/stats/bayes.ts
var Z_95 = 1.959963984540054;
var mean = (s) => s.sum / s.n;
var variance = (s) => Math.max(0, (s.sumSquares - s.sum ** 2 / s.n) / (s.n - 1));
function compareToControl(control, treatment) {
  if (control.n < 2 || treatment.n < 2 || mean(control) <= 0) return null;
  const cMean = mean(control);
  const tMean = mean(treatment);
  const lift = (tMean - cMean) / cMean;
  const v = variance(treatment) / (treatment.n * cMean ** 2) + tMean ** 2 * variance(control) / (control.n * cMean ** 4);
  const se = Math.sqrt(v);
  if (se === 0) {
    const certainty = lift === 0 ? 0.5 : lift > 0 ? 1 : 0;
    return { lift, ciLow: lift, ciHigh: lift, chanceToWin: certainty };
  }
  return { lift, ciLow: lift - Z_95 * se, ciHigh: lift + Z_95 * se, chanceToWin: normalCdf(lift / se) };
}
function isDecided(inf) {
  return inf.chanceToWin >= 0.95 || inf.chanceToWin <= 0.05;
}
function isDisplayable(arms, occurrence) {
  return arms.length >= 2 && arms.every((a) => a.n >= 50 && (!occurrence || a.sum >= 5));
}

// ../core/src/stats/power.ts
function requiredPerArm(baselineRate, relativeLift, alpha = 0.05, power = 0.8) {
  if (baselineRate <= 0 || baselineRate >= 1) throw new RangeError("baselineRate must be in (0, 1)");
  const p1 = baselineRate;
  const p2 = baselineRate * (1 + relativeLift);
  if (p2 <= 0 || p2 >= 1 || p2 === p1) throw new RangeError("relativeLift gives an invalid treatment rate");
  const pBar = (p1 + p2) / 2;
  const zA = normalQuantile(1 - alpha / 2);
  const zB = normalQuantile(power);
  const n = (zA * Math.sqrt(2 * pBar * (1 - pBar)) + zB * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p2 - p1) ** 2;
  return Math.ceil(n);
}

// ../core/src/stats/srm.ts
function chiSquareSurvival(statistic, df) {
  if (!Number.isInteger(df) || df < 1) throw new RangeError(`df must be a positive integer, got ${df}`);
  if (statistic <= 0) return 1;
  const y = statistic / 2;
  let a;
  let survival;
  let term;
  if (df % 2 === 1) {
    a = 0.5;
    survival = erfc(Math.sqrt(y));
    term = Math.sqrt(y) * Math.exp(-y) / (Math.sqrt(Math.PI) / 2);
  } else {
    a = 1;
    survival = Math.exp(-y);
    term = y * Math.exp(-y);
  }
  while (a + 1 <= df / 2) {
    survival += term;
    term *= y / (a + 1);
    a += 1;
  }
  return Math.min(1, Math.max(0, survival));
}
function srmPValue(observed, expectedShares) {
  if (observed.length !== expectedShares.length)
    throw new RangeError("observed and expectedShares differ in length");
  const total = observed.reduce((s, x) => s + x, 0);
  if (observed.length < 2 || total === 0 || expectedShares.some((s) => s <= 0)) return null;
  let statistic = 0;
  for (let i = 0; i < observed.length; i++) {
    const expected = total * expectedShares[i];
    statistic += (observed[i] - expected) ** 2 / expected;
  }
  return chiSquareSurvival(statistic, observed.length - 1);
}

// ../core/src/checks/codeScan.ts
import { readdirSync, readFileSync as readFileSync2, statSync } from "node:fs";
import { extname, join } from "node:path";
var SKIP_DIRS = /* @__PURE__ */ new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".venv",
  "venv",
  "__pycache__",
  "coverage",
  ".turbo"
]);
var CODE_EXT = /* @__PURE__ */ new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".mjs",
  ".cjs",
  ".vue",
  ".svelte",
  ".py",
  ".html",
  ".ejs",
  ".jinja",
  ".j2",
  ".hbs"
]);
var MAX_FILE_BYTES = 512 * 1024;
var EVENT_CALL = /\b(?:trackEvent|track_event)\s*\(\s*(['"`])([^'"`\n]+)\1/g;
var EXPOSURE_CALL = /\b(?:getExperimentFlag|get_experiment_flag|useExperiment|trackExposureEvent|track_exposure_event)\s*\(\s*(['"`])([^'"`\n]+)\1/g;
function* sourceFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* sourceFiles(join(dir, entry.name));
    } else if (entry.isFile() && CODE_EXT.has(extname(entry.name).toLowerCase())) {
      const path = join(dir, entry.name);
      if (statSync(path).size <= MAX_FILE_BYTES) yield { path, text: readFileSync2(path, "utf8") };
    }
  }
}
function scanCode(dir) {
  const events = /* @__PURE__ */ new Set();
  const exposures = /* @__PURE__ */ new Set();
  for (const { text } of sourceFiles(dir)) {
    for (const m of text.matchAll(EVENT_CALL)) events.add(m[2]);
    for (const m of text.matchAll(EXPOSURE_CALL)) exposures.add(m[2]);
  }
  return { events: [...events].sort(), exposures: [...exposures].sort() };
}
function filesRenderingText(dir, text) {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`>\\s*${escaped}\\s*<`);
  const hits = [];
  for (const f of sourceFiles(dir)) if (re.test(f.text)) hits.push(f.path);
  return hits;
}

// ../core/src/checks/live.ts
var ASSET = /<(?:script[^>]*\ssrc|link[^>]*\shref)=["']([^"']+)["']/gi;
async function checkAppServes(url, fetchImpl = fetch) {
  const t = "The app serves its page";
  const fail = (detail, fix) => ({
    id: "app-serves",
    status: "fail",
    title: t,
    detail,
    fix
  });
  let res;
  try {
    res = await fetchImpl(url, { signal: AbortSignal.timeout(15e3), redirect: "follow" });
  } catch (e) {
    return fail(
      `Nothing answers at ${url} (${e.message}).`,
      "Start the app with its usual start command and check again."
    );
  }
  if (res.status >= 500)
    return fail(`${url} answers ${res.status}.`, "Read the server log; the page itself fails.");
  const html = await res.text();
  const origin = new URL(res.url || url).origin;
  const assets = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(ASSET)) {
    try {
      const a = new URL(m[1], res.url || url);
      if (a.origin === origin) assets.add(a.href);
    } catch {
    }
  }
  const broken = [];
  for (const a of [...assets].slice(0, 30)) {
    try {
      const r = await fetchImpl(a, { signal: AbortSignal.timeout(15e3) });
      if (r.status >= 400) broken.push(`${new URL(a).pathname} \u2192 ${r.status}`);
    } catch (e) {
      broken.push(`${new URL(a).pathname} \u2192 ${e.message}`);
    }
  }
  if (broken.length)
    return fail(
      `The page loads, but ${broken.length} of its files don't: ${broken.slice(0, 3).join("; ")}. Visitors get a broken page.`,
      "Fix the failing files (often a bundling or import error in the code you added) and reload the page in a browser."
    );
  return {
    id: "app-serves",
    status: "pass",
    title: t,
    detail: `${url} and its ${assets.size} script/style files load.`
  };
}
var NODE_SDK = /from\s+["']@flagsmith\/nodejs["']|require\(\s*["']@flagsmith\/nodejs["']\s*\)/;
var BROWSER_ONLY_CALL = /\b(\w+)\.(init|identify)\s*\(/g;
function checkSdkApi(repoDir) {
  const t = "Each SDK is used with its own API";
  const misuses = [];
  for (const f of sourceFiles(repoDir)) {
    if (!NODE_SDK.test(f.text)) continue;
    for (const m of f.text.matchAll(BROWSER_ONLY_CALL)) {
      if (/flagsmith/i.test(m[1]))
        misuses.push(`${m[1]}.${m[2]}() in ${f.path.slice(repoDir.length + 1)}`);
    }
  }
  if (misuses.length)
    return {
      id: "sdk-api",
      status: "fail",
      title: t,
      detail: `Server code uses @flagsmith/nodejs but calls browser-SDK methods: ${misuses.slice(0, 3).join(", ")}. They throw at runtime.`,
      fix: "On the server: new Flagsmith({ environmentKey, enableEvents: true }), then getExperimentFlag(flag, identifier) and trackEvent(event, { identifier })."
    };
  return { id: "sdk-api", status: "pass", title: t, detail: "No browser-only calls on the server SDK." };
}
var BROWSER_SDK = /from\s+["'](?:@flagsmith\/flagsmith|flagsmith)(?:\/[\w-]+)?["']|require\(\s*["'](?:@flagsmith\/flagsmith|flagsmith)(?:\/[\w-]+)?["']\s*\)|<script[^>]+src=["'][^"']*flagsmith[^"']*["']/;
var FLUSH_INTERVAL = /flushInterval\s*:\s*([\d_]+)/g;
var MAX_BROWSER_FLUSH_MS = 2e3;
function checkBrowserFlush(repoDir) {
  const t = "Browser events are sent before the visitor leaves";
  let browser = null;
  const intervals = [];
  for (const f of sourceFiles(repoDir)) {
    if (BROWSER_SDK.test(f.text)) browser ??= f.path.slice(repoDir.length + 1);
    for (const m of f.text.matchAll(FLUSH_INTERVAL))
      intervals.push(Number(m[1].replaceAll("_", "")));
  }
  if (!browser)
    return { id: "browser-flush", status: "skip", title: t, detail: "No browser SDK in this repository." };
  const fix = "Pass eventProcessorConfig: { flushInterval: 1000 } in the browser SDK's init options (flagsmith.init or FlagsmithProvider).";
  if (!intervals.length)
    return {
      id: "browser-flush",
      status: "warn",
      title: t,
      detail: `${browser} uses the browser SDK with its default 10-second event buffer, and the SDK doesn't flush when the page closes. Visitors who leave sooner (and their conversions) never reach the experiment.`,
      fix
    };
  const longest = Math.max(...intervals);
  if (longest > MAX_BROWSER_FLUSH_MS)
    return {
      id: "browser-flush",
      status: "warn",
      title: t,
      detail: `flushInterval is ${longest} ms. Visitors who leave sooner never reach the experiment.`,
      fix
    };
  return { id: "browser-flush", status: "pass", title: t, detail: `flushInterval is ${longest} ms.` };
}

// ../core/src/checks/index.ts
var pct = (x, digits = 1) => `${(x * 100).toFixed(digits)}%`;
var signedPct = (x) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(1)}%`;
var result = (id, status, title, detail, fix) => fix ? { id, status, title, detail, fix } : { id, status, title, detail };
function running(s) {
  const t = "Experiment is running";
  const { status, id } = s.experiment;
  if (status === "running") return result("running", "pass", t, "Status is running.");
  if (status === "completed")
    return result("running", "pass", t, "Experiment is completed; results are final.");
  if (status === "paused")
    return result("running", "warn", t, "Experiment is paused, so new visitors are not being split.");
  return result(
    "running",
    "fail",
    t,
    "Experiment was created but never started, so nobody is in it and no exposure is recorded.",
    `Start it: POST /api/v1/environments/${s.envKey}/experiments/${id}/start/`
  );
}
function multivariate(s) {
  const t = "Flag is multivariate";
  if (s.feature.type === "MULTIVARIATE" && s.variants.length > 0)
    return result(
      "multivariate",
      "pass",
      t,
      `${s.feature.name} has ${s.variants.length} variant(s) besides control.`
    );
  return result(
    "multivariate",
    "fail",
    t,
    `${s.feature.name} has no variants to compare against control.`,
    "Add a keyed variant to the flag."
  );
}
function variantKeys(s) {
  const t = "Every variant has a key";
  const missing = s.variants.filter((v) => !v.key);
  if (missing.length)
    return result(
      "variant-keys",
      "fail",
      t,
      `${missing.length} variant(s) have no key; exposures for them are not counted.`,
      "flagsmith feature variant update <flag> --key <key>"
    );
  if (s.variants.some((v) => v.key === "control"))
    return result(
      "variant-keys",
      "fail",
      t,
      `"control" is reserved for the flag's own value.`,
      "Rename the variant key."
    );
  return result("variant-keys", "pass", t, s.variants.map((v) => v.key).join(", "));
}
function metricAttached(s) {
  const t = "A metric is attached";
  if (!s.metrics.length)
    return result("metric-attached", "fail", t, "The experiment has no metric, so it can't pick a winner.");
  const unnamed = s.metrics.filter((m) => !m.event);
  if (unnamed.length)
    return result("metric-attached", "fail", t, `Metric "${unnamed[0]?.name}" has no event name.`);
  return result("metric-attached", "pass", t, s.metrics.map((m) => `${m.name} \u2190 "${m.event}"`).join("; "));
}
function codeChecks(s, repoDir) {
  const te = "The code sends the metric's event";
  const tx = "The code records exposures";
  if (!repoDir)
    return [
      result("event-in-code", "skip", te, "No repository given (--repo)."),
      result("exposure-in-code", "skip", tx, "No repository given (--repo).")
    ];
  const found = scanCode(repoDir);
  const problems = [];
  for (const m of s.metrics) {
    if (!m.event || found.events.includes(m.event)) continue;
    const near = found.events.find((e) => e.toLowerCase() === m.event?.toLowerCase());
    problems.push(
      near ? `the code sends "${near}", the metric counts "${m.event}" (event names are case-sensitive; unmatched events are silently ignored)` : `no trackEvent("${m.event}") found in the code`
    );
  }
  const event = problems.length ? result(
    "event-in-code",
    "fail",
    te,
    `${problems.join("; ")}.`,
    "Make the trackEvent name match the metric's event exactly."
  ) : result(
    "event-in-code",
    "pass",
    te,
    `Found ${found.events.map((e) => `"${e}"`).join(", ") || "no events"}.`
  );
  const exposure = found.exposures.includes(s.feature.name) ? result("exposure-in-code", "pass", tx, `getExperimentFlag("${s.feature.name}") found.`) : result(
    "exposure-in-code",
    "fail",
    tx,
    `No getExperimentFlag / useExperiment call for "${s.feature.name}"; reading the flag another way records no exposure.`,
    `Read the flag with getExperimentFlag("${s.feature.name}") where the visitor sees it.`
  );
  return [event, exposure];
}
function identicalValues(s, repoDir) {
  const t = "Arms differ";
  const values = [String(s.feature.controlValue), ...s.variants.map((v) => String(v.value))];
  if (new Set(values).size < values.length)
    return result(
      "identical-values",
      "fail",
      t,
      `Two arms carry the same flag value (${values.join(" / ")}); the test compares a thing with itself.`
    );
  if (repoDir) {
    for (const v of s.variants) {
      if (typeof v.value !== "string" || v.value.length < 2) continue;
      const files = filesRenderingText(repoDir, v.value);
      if (files.length)
        return result(
          "identical-values",
          "warn",
          t,
          `Variant "${v.key}" shows "${v.value}", which is already the text in ${relative(repoDir, files[0])}. If that is what control renders, both arms look the same.`,
          "Open both arms side by side, or run the oracle, before trusting any result."
        );
    }
  }
  return result("identical-values", "pass", t, "No two arms carry the same value.");
}
function exposuresAllArms(s) {
  const t = "Every arm gets exposures";
  if (!s.results)
    return result("exposures-all-arms", "skip", t, "No results computed yet (refresh results first).");
  const keys = s.split ? Object.keys(s.split) : ["control", ...s.variants.map((v) => v.key ?? "?")];
  const empty = keys.filter((k) => !(s.results?.exposures[k] ?? 0));
  if (empty.length)
    return result(
      "exposures-all-arms",
      "fail",
      t,
      `No exposures for ${empty.join(", ")}; only one side of the test is being measured.`
    );
  return result(
    "exposures-all-arms",
    "pass",
    t,
    keys.map((k) => `${k} ${s.results?.exposures[k]}`).join(" \xB7 ")
  );
}
function srm(s) {
  const t = "Traffic split matches the configuration (SRM)";
  if (!s.results) return result("srm", "skip", t, "No results computed yet.");
  if (!s.split) return result("srm", "skip", t, "A variant has no key, so the split can't be checked.");
  const split = s.split;
  const keys = Object.keys(split);
  const observed = keys.map((k) => s.results?.exposures[k] ?? 0);
  const total = observed.reduce((a, b) => a + b, 0);
  if (total < 100) return result("srm", "skip", t, `${total} identities so far; the check needs 100.`);
  const p = srmPValue(
    observed,
    keys.map((k) => split[k] ?? 0)
  );
  const engine = s.results.srmPValue === null ? " (the experiment engine reports no SRM value for this experiment)" : "";
  const detail = `${keys.map((k, i) => `${k} ${observed[i]}`).join(" vs ")} on a ${keys.map((k) => pct(split[k] ?? 0, 0)).join("/")} split: p = ${p?.toFixed(3)}${engine}.`;
  if (p !== null && p < 1e-3)
    return result(
      "srm",
      "fail",
      t,
      detail,
      "Find what drops or duplicates exposures in one arm before reading any result."
    );
  return result("srm", "pass", t, detail);
}
function primaryMetric(s) {
  return s.metrics.find((m) => m.expectedDirection === "increase" || m.expectedDirection === "decrease") ?? s.metrics[0];
}
function syntheticWinner(s, synthetic) {
  const t = "No winner from simulated traffic";
  if (!s.results) return result("synthetic-winner", "skip", t, "No results computed yet.");
  const metric = primaryMetric(s);
  const data = s.results.metrics.find((m) => m.metricId === metric?.id);
  if (!metric || !data)
    return result("synthetic-winner", "skip", t, "No results for the primary metric yet.");
  if (!isDisplayable(Object.values(data.variants), metric.aggregation === "occurrence"))
    return result(
      "synthetic-winner",
      "pass",
      t,
      "The dashboard is still collecting data; nothing is declared."
    );
  const control = data.variants.control;
  let decided;
  for (const [key, stats] of Object.entries(data.variants)) {
    if (key === "control" || !control) continue;
    const inf = data.inference[key] ?? compareToControl(control, stats);
    if (inf && isDecided(inf)) decided = { key, inf };
  }
  if (!decided) return result("synthetic-winner", "pass", t, "No arm is declared winning or losing.");
  const verdict = decided.inf.chanceToWin >= 0.95 ? "winning" : "losing";
  const claim = `The dashboard calls "${decided.key}" ${verdict} (${pct(decided.inf.chanceToWin)} chance to win, ${signedPct(decided.inf.lift)} lift)`;
  if (synthetic === true)
    return result(
      "synthetic-winner",
      "fail",
      t,
      `${claim}, but all of this traffic is simulated, so the script picked that result. Simulated traffic proves the wiring, never a winner.`,
      "Smoke-test with the same conversion rate in every arm (twoheads probe), and say the numbers are synthetic."
    );
  if (synthetic === false) return result("synthetic-winner", "pass", t, `${claim}, on real traffic.`);
  return result(
    "synthetic-winner",
    "warn",
    t,
    `${claim}. If any of this traffic is simulated, that result is made up.`,
    "Pass --synthetic or --real."
  );
}
function readiness(s) {
  const t = "Enough data to call it";
  if (!s.results) return result("readiness", "skip", t, "No results computed yet.");
  const metric = primaryMetric(s);
  const data = s.results.metrics.find((m) => m.metricId === metric?.id);
  const control = data?.variants.control;
  if (!metric || !data || !control || metric.aggregation !== "occurrence")
    return result("readiness", "skip", t, "Sizing is only estimated for conversion metrics.");
  const baseline = control.sum / control.n;
  if (baseline <= 0 || baseline >= 1)
    return result("readiness", "skip", t, `Control converts at ${pct(baseline)}; can't size from that.`);
  const need = requiredPerArm(baseline, 0.2);
  const have = Math.min(...Object.values(data.variants).map((v) => v.n));
  const detail = `About ${need} identities per arm detect a 20% lift on a ${pct(baseline)} baseline; the smallest arm has ${have}.`;
  return result("readiness", have >= need ? "pass" : "warn", t, detail);
}
function runChecks(snap, opts = {}) {
  return [
    running(snap),
    multivariate(snap),
    variantKeys(snap),
    metricAttached(snap),
    ...codeChecks(snap, opts.repoDir),
    opts.repoDir ? checkSdkApi(opts.repoDir) : {
      id: "sdk-api",
      status: "skip",
      title: "Each SDK is used with its own API",
      detail: "No repository given (--repo)."
    },
    opts.repoDir ? checkBrowserFlush(opts.repoDir) : {
      id: "browser-flush",
      status: "skip",
      title: "Browser events are sent before the visitor leaves",
      detail: "No repository given (--repo)."
    },
    identicalValues(snap, opts.repoDir),
    exposuresAllArms(snap),
    srm(snap),
    syntheticWinner(snap, opts.synthetic),
    readiness(snap)
  ];
}
function summarize(results) {
  const failed = results.filter((r) => r.status === "fail").map((r) => r.id);
  return { ok: failed.length === 0, failed };
}

// ../core/src/flagsmith/admin.ts
var FlagsmithApiError = class extends Error {
  status;
  method;
  path;
  detail;
  constructor(status, method, path, detail) {
    super(`Flagsmith ${method} ${path} failed with ${status}: ${detail}`);
    this.name = "FlagsmithApiError";
    this.status = status;
    this.method = method;
    this.path = path;
    this.detail = detail;
  }
};
var seg = (v) => encodeURIComponent(String(v));
var FlagsmithAdmin = class {
  baseUrl;
  #auth;
  constructor(opts) {
    this.baseUrl = opts.baseUrl.replace(/\/+$/, "");
    this.#auth = `${opts.authScheme ?? "Api-Key"} ${opts.apiKey}`;
  }
  async request(method, path, body) {
    const res = await fetch(`${this.baseUrl}/api/v1${path}`, {
      method,
      headers: { authorization: this.#auth, "content-type": "application/json", accept: "application/json" },
      body: body === void 0 ? void 0 : JSON.stringify(body)
    });
    const text = await res.text();
    if (!res.ok) throw new FlagsmithApiError(res.status, method, path, text.slice(0, 300));
    return { status: res.status, data: text ? JSON.parse(text) : null };
  }
  async #get(path) {
    return (await this.request("GET", path)).data;
  }
  async #post(path, body) {
    return (await this.request("POST", path, body ?? {})).data;
  }
  // organisations / projects / environments
  listOrganisations() {
    return this.#get("/organisations/");
  }
  createOrganisation(name) {
    return this.#post("/organisations/", { name });
  }
  createProject(name, organisation) {
    return this.#post("/projects/", { name, organisation });
  }
  createEnvironment(name, project) {
    return this.#post("/environments/", { name, project });
  }
  createMasterKey(organisation, name) {
    return this.#post(
      `/organisations/${seg(organisation)}/master-api-keys/`,
      {
        name,
        is_admin: true
      }
    );
  }
  createServerKey(envKey, name) {
    return this.#post(`/environments/${seg(envKey)}/api-keys/`, { name });
  }
  connectDbWarehouse(envKey) {
    return this.#post(`/environments/${seg(envKey)}/warehouse-connections/`, {
      warehouse_type: "postgres",
      config: { source: "flagsmith_database" }
    });
  }
  // experiments
  listExperiments(envKey) {
    return this.#get(`/environments/${seg(envKey)}/experiments/`);
  }
  getExperiment(envKey, id) {
    return this.#get(`/environments/${seg(envKey)}/experiments/${seg(id)}/`);
  }
  listMetrics(envKey) {
    return this.#get(`/environments/${seg(envKey)}/experiment-metrics/`);
  }
  getResults(envKey, id) {
    return this.#get(
      `/environments/${seg(envKey)}/experiments/${seg(id)}/results/`
    );
  }
  async refreshResults(envKey, id) {
    try {
      await this.#post(`/environments/${seg(envKey)}/experiments/${seg(id)}/results/refresh/`);
      return "accepted";
    } catch (e) {
      if (e instanceof FlagsmithApiError && e.status === 429) return "throttled";
      if (e instanceof FlagsmithApiError && e.status === 400) return "not_allowed";
      throw e;
    }
  }
  start(envKey, id) {
    return this.#post(`/environments/${seg(envKey)}/experiments/${seg(id)}/start/`);
  }
  pause(envKey, id) {
    return this.#post(`/environments/${seg(envKey)}/experiments/${seg(id)}/pause/`);
  }
  complete(envKey, id, decision) {
    return this.#post(`/environments/${seg(envKey)}/experiments/${seg(id)}/complete/`, decision);
  }
  updateHypothesis(envKey, id, hypothesis) {
    return this.request("PATCH", `/environments/${seg(envKey)}/experiments/${seg(id)}/`, {
      hypothesis
    });
  }
};

// ../core/src/flagsmith/snapshot.ts
var obj = (v) => v && typeof v === "object" ? v : {};
var arr = (v) => Array.isArray(v) ? v : [];
var num = (v, fallback = 0) => typeof v === "number" ? v : fallback;
var str = (v) => typeof v === "string" ? v : null;
function optionValue(o) {
  for (const k of ["string_value", "integer_value", "boolean_value"])
    if (o[k] !== null && o[k] !== void 0) return o[k];
  return null;
}
function parseResults(raw) {
  const r = obj(raw);
  if (!raw || !r.payload) return null;
  const payload = obj(r.payload);
  const exposures = {};
  for (const p of arr(obj(payload.exposures_timeseries).points)) {
    for (const [key, n] of Object.entries(obj(obj(p).new_identities)))
      exposures[key] = (exposures[key] ?? 0) + num(n);
  }
  return {
    asOf: str(r.as_of),
    srmPValue: typeof payload.srm_p_value === "number" ? payload.srm_p_value : null,
    exposures,
    metrics: arr(payload.metrics).map((m) => {
      const mm = obj(m);
      const variants = Object.fromEntries(
        Object.entries(obj(mm.variants)).map(([k, v]) => {
          const s = obj(v);
          return [k, { n: num(s.n), sum: num(s.sum), sumSquares: num(s.sum_squares) }];
        })
      );
      const inference = Object.fromEntries(
        Object.entries(obj(mm.inference)).map(([k, v]) => {
          const s = obj(v);
          return [
            k,
            {
              lift: num(s.lift),
              ciLow: num(s.ci_low),
              ciHigh: num(s.ci_high),
              chanceToWin: num(s.chance_to_win)
            }
          ];
        })
      );
      return { metricId: num(mm.metric_id), variants, inference };
    })
  };
}
async function loadSnapshot(admin, envKey, experimentId) {
  const [exp, metricPage, results] = await Promise.all([
    admin.getExperiment(envKey, experimentId),
    admin.listMetrics(envKey),
    admin.getResults(envKey, experimentId)
  ]);
  const feature = obj(exp.feature);
  const variants = arr(feature.multivariate_options).map((o) => {
    const oo = obj(o);
    return { optionId: num(oo.id), key: str(oo.key), value: optionValue(oo) };
  });
  const rollout = obj(exp.experiment_rollout);
  let split = {};
  let allocated = 0;
  for (const v of arr(rollout.multivariate_feature_state_values)) {
    const vv = obj(v);
    const option = variants.find((x) => x.optionId === num(vv.multivariate_feature_option));
    const share = num(vv.percentage_allocation) / 100;
    if (!option?.key) {
      split = null;
      break;
    }
    split[option.key] = share;
    allocated += share;
  }
  if (split) split = { control: Math.max(0, 1 - allocated), ...split };
  const definitions = /* @__PURE__ */ new Map();
  for (const m of metricPage.results) definitions.set(num(m.id), str(obj(m.definition).event));
  const metrics = arr(exp.metrics).map((m) => {
    const mm = obj(m);
    return {
      id: num(mm.metric),
      name: str(mm.metric_name) ?? "",
      event: definitions.get(num(mm.metric)) ?? null,
      aggregation: str(mm.aggregation) ?? "occurrence",
      expectedDirection: str(mm.expected_direction) ?? "increase"
    };
  });
  return {
    envKey,
    experiment: {
      id: num(exp.id),
      name: str(exp.name) ?? "",
      hypothesis: str(exp.hypothesis) ?? "",
      status: str(exp.status) ?? "created",
      startedAt: str(exp.started_at)
    },
    feature: {
      id: num(feature.id),
      name: str(feature.name) ?? "",
      type: str(feature.type) ?? "",
      controlValue: feature.initial_value ?? null
    },
    variants,
    split,
    metrics,
    results: parseResults(results.results)
  };
}

// src/render.ts
var MARK = { pass: "\u2714", warn: "!", fail: "\u2716", skip: "\u2013" };
var UNSAFE = new RegExp("[\\p{Cc}\\p{Cf}\\u2028\\u2029]", "gu");
var clean = (s) => String(s).replace(UNSAFE, " ").replace(/ {2,}/g, " ").trim();
function renderHuman(snap, checks) {
  const head = [
    "Twoheads check",
    `${clean(snap.experiment.name)} (#${clean(snap.experiment.id)})`,
    clean(snap.feature.name),
    clean(snap.experiment.status)
  ].join(" \xB7 ");
  const lines = [head, ""];
  for (const c of checks) {
    lines.push(
      `${MARK[c.status]} ${clean(c.title)} \u2014 ${c.status === "skip" ? "skipped: " : ""}${clean(c.detail)}`
    );
    if (c.fix && (c.status === "fail" || c.status === "warn")) lines.push(`    fix: ${clean(c.fix)}`);
  }
  const failing = checks.filter((c) => c.status === "fail").length;
  lines.push(
    "",
    failing ? `${failing} failing check${failing > 1 ? "s" : ""}. Don't read a winner off this experiment yet.` : "No failing checks."
  );
  return `${lines.join("\n")}
`;
}

// src/commands/approve.ts
var realTerminal = () => ({
  isTTY: Boolean(process.stdin.isTTY && process.stdout.isTTY),
  print: (t) => process.stdout.write(t),
  async ask(q) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    try {
      return await rl.question(q);
    } finally {
      rl.close();
    }
  }
});
async function runApproveCommand(argv, env, term) {
  const id = argv[0];
  const store = new ApprovalStore(env.TWOHEADS_APPROVALS ?? join2(homedir(), ".twoheads", "approvals.json"));
  if (!id) {
    const pending = store.pending();
    return {
      code: 0,
      stdout: pending.length ? `${pending.map((r) => `${r.id}  ${r.action} experiment ${r.experimentId}  ${clean(r.memo)}`).join("\n")}
` : "No requests waiting.\n",
      stderr: ""
    };
  }
  if (!term.isTTY)
    return {
      code: 2,
      stdout: "",
      stderr: "Approvals need a person at a terminal (no TTY detected). Nothing approved.\n"
    };
  const req = store.get(id);
  if (!req) return { code: 2, stdout: "", stderr: `No request ${clean(id)}.
` };
  term.print(
    [
      `Request ${req.id}: ${req.action.toUpperCase()} experiment ${req.experimentId} in environment ${clean(req.envKey)}`,
      req.rollout ? `Roll out: ${clean(req.rollout.decision)} ${clean(req.rollout.variantKey ?? "")}` : "",
      `Hypothesis: ${clean(req.card.hypothesis)}`,
      `Primary metric: ${clean(req.card.primaryMetric)}`,
      `Guardrails: ${clean(req.card.guardrails.join(", ") || "none")}`,
      `Sample size per arm: ${req.card.sampleSizePerArm}`,
      `Decision rule: ${clean(req.card.decisionRule)}`,
      `Agent's note: ${clean(req.memo)}`,
      ""
    ].filter((l) => l !== "").join("\n").concat("\n")
  );
  const typed = (await term.ask(`Type the experiment id (${req.experimentId}) to approve, anything else to refuse: `)).trim();
  if (typed !== String(req.experimentId)) return { code: 1, stdout: "Not approved.\n", stderr: "" };
  try {
    store.approve(id, `${userInfo().username} (terminal)`);
  } catch (e) {
    if (e instanceof ApprovalError) return { code: 1, stdout: "", stderr: `${e.message}
` };
    throw e;
  }
  return { code: 0, stdout: `Approved. The agent can now carry out request ${req.id}, once.
`, stderr: "" };
}

// src/commands/check.ts
import { parseArgs } from "node:util";

// src/env.ts
var DEFAULT_API_URL = "https://api.flagsmith.com";
function scopedKeyName(apiUrl) {
  const u = new URL(apiUrl);
  const host = u.hostname.replace(/[^A-Za-z0-9]/g, "_");
  return `FLAGSMITH_API_KEY_${host}${u.port ? `_${u.port}` : ""}`;
}
function resolveApiKey(apiUrl, env) {
  return env[scopedKeyName(apiUrl)] || env.FLAGSMITH_API_KEY || null;
}
function resolveApiUrl(flag, env) {
  return (flag || env.FLAGSMITH_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
}
var isFlagsmithCloud = (apiUrl) => new URL(apiUrl).hostname.endsWith("flagsmith.com");

// src/commands/check.ts
var CHECK_USAGE = `Usage: twoheads check --env <environment key> [--experiment <id> | --flag <name>] [--repo <dir>] [--url <running app>] [--synthetic | --real] [--json] [--api-url <url>]

Reads one Flagsmith experiment and tells you whether it can actually pick a winner.
Auth: FLAGSMITH_API_KEY, or the host-scoped FLAGSMITH_API_KEY_<host>_<port> the Flagsmith CLI uses.
Exit codes: 0 no failing checks, 1 failing checks, 2 usage or network error.`;
var usageError = (msg) => ({
  code: 2,
  stdout: "",
  stderr: `${msg}

${CHECK_USAGE}
`
});
async function pickExperiment(admin, envKey, id, flag) {
  if (id) return Number(id);
  const list = (await admin.listExperiments(envKey)).results;
  const candidates = flag ? list.filter((e) => e.feature?.name === flag) : list;
  if (!candidates.length)
    return flag ? `No experiment on flag "${flag}".` : "No experiments in this environment.";
  const live = candidates.filter((e) => e.status !== "completed");
  const pool = live.length ? live : candidates;
  if (!flag && pool.length > 1)
    return `Several experiments (${pool.map((e) => `#${e.id} ${e.feature?.name}`).join(", ")}); pass --experiment or --flag.`;
  return Math.max(...pool.map((e) => e.id));
}
async function runCheckCommand(argv, env) {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        env: { type: "string" },
        experiment: { type: "string" },
        flag: { type: "string" },
        repo: { type: "string" },
        synthetic: { type: "boolean" },
        real: { type: "boolean" },
        json: { type: "boolean" },
        "api-url": { type: "string" },
        url: { type: "string" }
      }
    }));
  } catch (e) {
    return usageError(e.message);
  }
  const envKey = values.env;
  if (!envKey) return usageError("Missing --env <environment key>.");
  if (values.synthetic && values.real) return usageError("Pass --synthetic or --real, not both.");
  const apiUrl = resolveApiUrl(values["api-url"], env);
  const apiKey = resolveApiKey(apiUrl, env);
  if (!apiKey) return usageError(`No API key: set ${scopedKeyName(apiUrl)} or FLAGSMITH_API_KEY.`);
  const admin = new FlagsmithAdmin({ baseUrl: apiUrl, apiKey });
  try {
    const picked = await pickExperiment(
      admin,
      envKey,
      values.experiment,
      values.flag
    );
    if (typeof picked === "string") return usageError(picked);
    const snap = await loadSnapshot(admin, envKey, picked);
    const synthetic = values.synthetic ? true : values.real ? false : void 0;
    const checks = runChecks(snap, {
      ...values.repo ? { repoDir: values.repo } : {},
      ...synthetic === void 0 ? {} : { synthetic }
    });
    if (values.url) checks.push(await checkAppServes(values.url));
    const summary = summarize(checks);
    const stdout = values.json ? `${JSON.stringify(
      {
        ...summary,
        experiment: {
          id: snap.experiment.id,
          name: snap.experiment.name,
          flag: snap.feature.name,
          status: snap.experiment.status
        },
        checks
      },
      null,
      2
    )}
` : renderHuman(snap, checks);
    return { code: summary.ok ? 0 : 1, stdout, stderr: "" };
  } catch (e) {
    const msg = e instanceof FlagsmithApiError ? e.message : `Request failed: ${e.message}`;
    return { code: 2, stdout: "", stderr: `${clean(msg)}
` };
  }
}

// src/commands/probe.ts
import { randomUUID } from "node:crypto";
import { parseArgs as parseArgs2 } from "node:util";

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/features/models.js
import { randomUUID as uuidv4 } from "node:crypto";

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/utils/hashing/index.js
import { createHash } from "node:crypto";
var md5 = (data) => createHash("md5").update(data).digest("hex");
var makeRepeated = (arr2, repeats) => Array.from({ length: repeats }, () => arr2).flat();
function getHashedPercentageForObjIds(objectIds, iterations = 1) {
  let toHash = makeRepeated(objectIds, iterations).join(",");
  const hashedValue = md5(toHash);
  const hashedInt = BigInt("0x" + hashedValue);
  const value = Number(hashedInt % 9999n) / 9998 * 100;
  if (value === 100) {
    return getHashedPercentageForObjIds(objectIds, iterations + 1);
  }
  return value;
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/features/models.js
var FeatureModel = class {
  id;
  name;
  type;
  constructor(id, name, type) {
    this.id = id;
    this.name = name;
    this.type = type;
  }
  eq(other) {
    return !!other && this.id === other.id;
  }
};
var MultivariateFeatureOptionModel = class {
  value;
  id;
  key;
  constructor(value, id, key) {
    this.value = value;
    this.id = id;
    this.key = key;
  }
};
var MultivariateFeatureStateValueModel = class {
  multivariateFeatureOption;
  percentageAllocation;
  id;
  mvFsValueUuid = uuidv4();
  constructor(multivariate_feature_option, percentage_allocation, id, mvFsValueUuid) {
    this.id = id;
    this.percentageAllocation = percentage_allocation;
    this.multivariateFeatureOption = multivariate_feature_option;
    this.mvFsValueUuid = mvFsValueUuid || this.mvFsValueUuid;
  }
};
var FeatureStateModel = class {
  feature;
  enabled;
  djangoID;
  featurestateUUID = uuidv4();
  featureSegment;
  experiment;
  value;
  multivariateFeatureStateValues = [];
  constructor(feature, enabled, djangoID, value, featurestateUuid = uuidv4()) {
    this.feature = feature;
    this.enabled = enabled;
    this.djangoID = djangoID;
    this.value = value;
    this.featurestateUUID = featurestateUuid;
  }
  setValue(value) {
    this.value = value;
  }
  getValue(identityId) {
    if (!!identityId && this.multivariateFeatureStateValues.length > 0) {
      return this.getMultivariateValue(identityId);
    }
    return this.value;
  }
  /*
      Returns `True` if `this` is higher segment priority than `other`
      (i.e. has lower value for featureSegment.priority)
      NOTE:
          A segment will be considered higher priority only if:
          1. `other` does not have a feature segment(i.e: it is an environment feature state or it's a
          feature state with feature segment but from an old document that does not have `featureSegment.priority`)
          but `this` does.
          2. `other` have a feature segment with high priority
  */
  isHigherSegmentPriority(other) {
    if (!other.featureSegment || !this.featureSegment) {
      return !!this.featureSegment && !other.featureSegment;
    }
    return this.featureSegment.priority < other.featureSegment.priority;
  }
  getMultivariateValue(identityID) {
    let percentageValue;
    let startPercentage = 0;
    const sortedF = this.multivariateFeatureStateValues.sort((a, b) => {
      return a.id - b.id;
    });
    for (const myValue of sortedF) {
      switch (myValue.percentageAllocation) {
        case 0:
          continue;
        case 100:
          return myValue.multivariateFeatureOption.value;
        default:
          if (percentageValue === void 0) {
            percentageValue = getHashedPercentageForObjIds([
              this.djangoID || this.featurestateUUID,
              identityID
            ]);
          }
      }
      const limit = myValue.percentageAllocation + startPercentage;
      if (startPercentage <= percentageValue && percentageValue < limit) {
        return myValue.multivariateFeatureOption.value;
      }
      startPercentage = limit;
    }
    return this.value;
  }
};
var FeatureSegment = class {
  priority;
  constructor(priority) {
    this.priority = priority;
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/features/util.js
function buildFeatureModel(featuresModelJSON) {
  return new FeatureModel(featuresModelJSON.id, featuresModelJSON.name, featuresModelJSON.type);
}
function buildFeatureStateModel(featuresStateModelJSON) {
  const featureStateModel = new FeatureStateModel(buildFeatureModel(featuresStateModelJSON.feature), featuresStateModelJSON.enabled, featuresStateModelJSON.django_id, featuresStateModelJSON.feature_state_value, featuresStateModelJSON.featurestate_uuid);
  featureStateModel.featureSegment = featuresStateModelJSON.feature_segment ? buildFeatureSegment(featuresStateModelJSON.feature_segment) : void 0;
  featureStateModel.experiment = featuresStateModelJSON.metadata?.experiment ?? void 0;
  const multivariateFeatureStateValues = featuresStateModelJSON.multivariate_feature_state_values ? featuresStateModelJSON.multivariate_feature_state_values.map((fsv) => {
    const featureOption = new MultivariateFeatureOptionModel(fsv.multivariate_feature_option.value, fsv.multivariate_feature_option.id, fsv.multivariate_feature_option.key ?? void 0);
    return new MultivariateFeatureStateValueModel(featureOption, fsv.percentage_allocation, fsv.id, fsv.mv_fs_value_uuid);
  }) : [];
  featureStateModel.multivariateFeatureStateValues = multivariateFeatureStateValues;
  return featureStateModel;
}
function buildFeatureSegment(featureSegmentJSON) {
  return new FeatureSegment(featureSegmentJSON.priority);
}
function uuidToBigInt(uuid) {
  return BigInt("0x" + uuid.replace(/-/g, ""));
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/utils/collections.js
var IdentityFeaturesList = class extends Array {
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/identities/models.js
import { randomUUID as uuidv42 } from "node:crypto";
var IdentityModel = class _IdentityModel {
  identifier;
  environmentApiKey;
  createdDate;
  identityFeatures;
  identityTraits;
  identityUuid;
  djangoID;
  constructor(created_date, identityTraits, identityFeatures, environmentApiKey, identifier, identityUuid, djangoID) {
    this.identityUuid = identityUuid || uuidv42();
    this.createdDate = Date.parse(created_date) || Date.now();
    this.identityTraits = identityTraits;
    this.identityFeatures = new IdentityFeaturesList(...identityFeatures);
    this.environmentApiKey = environmentApiKey;
    this.identifier = identifier;
    this.djangoID = djangoID;
  }
  get compositeKey() {
    return _IdentityModel.generateCompositeKey(this.environmentApiKey, this.identifier);
  }
  static generateCompositeKey(env_key, identifier) {
    return `${env_key}_${identifier}`;
  }
  updateTraits(traits) {
    const existingTraits = /* @__PURE__ */ new Map();
    for (const trait of this.identityTraits) {
      existingTraits.set(trait.traitKey, trait);
    }
    for (const trait of traits) {
      if (!!trait.traitValue) {
        existingTraits.set(trait.traitKey, trait);
      } else {
        existingTraits.delete(trait.traitKey);
      }
    }
    this.identityTraits = [];
    for (const [k, v] of existingTraits.entries()) {
      this.identityTraits.push(v);
    }
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/identities/traits/models.js
var TraitModel = class {
  traitKey;
  traitValue;
  constructor(key, value) {
    this.traitKey = key;
    this.traitValue = value;
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/identities/util.js
function buildTraitModel(traitJSON) {
  return new TraitModel(traitJSON.trait_key, traitJSON.trait_value);
}
function buildIdentityModel(identityJSON) {
  const featureList = identityJSON.identity_features ? new IdentityFeaturesList(...identityJSON.identity_features.map((f) => buildFeatureStateModel(f))) : [];
  const model = new IdentityModel(identityJSON.created_date, identityJSON.identity_traits ? identityJSON.identity_traits.map((trait) => buildTraitModel(trait)) : [], featureList, identityJSON.environment_api_key, identityJSON.identifier, identityJSON.identity_uuid);
  model.djangoID = identityJSON.django_id;
  return model;
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/organisations/models.js
var OrganisationModel = class {
  id;
  name;
  featureAnalytics;
  stopServingFlags;
  persistTraitData;
  constructor(id, name, featureAnalytics, stopServingFlags, persistTraitData) {
    this.id = id;
    this.name = name;
    this.featureAnalytics = featureAnalytics;
    this.stopServingFlags = stopServingFlags;
    this.persistTraitData = persistTraitData;
  }
  get uniqueSlug() {
    return this.id.toString() + "-" + this.name;
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/organisations/util.js
function buildOrganizationModel(organizationJSON) {
  return new OrganisationModel(organizationJSON.id, organizationJSON.name, organizationJSON.feature_analytics, organizationJSON.stop_serving_flags, organizationJSON.persist_trait_data);
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/segments/models.js
var semver = __toESM(require_semver2(), 1);

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/utils/index.js
function getCastingFunction(traitType) {
  switch (traitType) {
    case "boolean":
      return (x) => !["False", "false"].includes(x);
    case "number":
      return (x) => parseFloat(x);
    case "semver":
      return (x) => removeSemverSuffix(x);
    default:
      return (x) => String(x);
  }
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/segments/constants.js
var ALL_RULE = "ALL";
var ANY_RULE = "ANY";
var NONE_RULE = "NONE";
var IDENTITY_OVERRIDE_SEGMENT_NAME = "identity_overrides";
var EQUAL = "EQUAL";
var GREATER_THAN = "GREATER_THAN";
var LESS_THAN = "LESS_THAN";
var LESS_THAN_INCLUSIVE = "LESS_THAN_INCLUSIVE";
var CONTAINS = "CONTAINS";
var GREATER_THAN_INCLUSIVE = "GREATER_THAN_INCLUSIVE";
var NOT_CONTAINS = "NOT_CONTAINS";
var NOT_EQUAL = "NOT_EQUAL";
var REGEX = "REGEX";
var PERCENTAGE_SPLIT = "PERCENTAGE_SPLIT";
var IS_SET = "IS_SET";
var IS_NOT_SET = "IS_NOT_SET";
var MODULO = "MODULO";
var IN = "IN";
var CONDITION_OPERATORS = {
  EQUAL,
  GREATER_THAN,
  LESS_THAN,
  LESS_THAN_INCLUSIVE,
  CONTAINS,
  GREATER_THAN_INCLUSIVE,
  NOT_CONTAINS,
  NOT_EQUAL,
  REGEX,
  PERCENTAGE_SPLIT,
  IS_SET,
  IS_NOT_SET,
  MODULO,
  IN
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/features/constants.js
var CONSTANTS = {
  STANDARD: "STANDARD",
  MULTIVARIATE: "MULTIVARIATE"
};
var CONTROL_VARIANT = "control";

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/evaluation/models.js
var SegmentSource;
(function(SegmentSource2) {
  SegmentSource2["API"] = "api";
  SegmentSource2["IDENTITY_OVERRIDE"] = "identity_override";
})(SegmentSource || (SegmentSource = {}));

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/segments/models.js
var all = (iterable) => iterable.filter((e) => !!e).length === iterable.length;
var any = (iterable) => iterable.filter((e) => !!e).length > 0;
var matchingFunctions = {
  [CONDITION_OPERATORS.EQUAL]: (thisValue, otherValue) => thisValue == otherValue,
  [CONDITION_OPERATORS.GREATER_THAN]: (thisValue, otherValue) => otherValue > thisValue,
  [CONDITION_OPERATORS.GREATER_THAN_INCLUSIVE]: (thisValue, otherValue) => otherValue >= thisValue,
  [CONDITION_OPERATORS.LESS_THAN]: (thisValue, otherValue) => thisValue > otherValue,
  [CONDITION_OPERATORS.LESS_THAN_INCLUSIVE]: (thisValue, otherValue) => thisValue >= otherValue,
  [CONDITION_OPERATORS.NOT_EQUAL]: (thisValue, otherValue) => thisValue != otherValue,
  [CONDITION_OPERATORS.CONTAINS]: (thisValue, otherValue) => {
    try {
      return !!otherValue && otherValue.includes(thisValue);
    } catch {
      return false;
    }
  }
};
var safeSemverCompare = (semverMatchingFunction2) => {
  return (conditionValue, traitValue) => {
    try {
      return semverMatchingFunction2(conditionValue, traitValue);
    } catch {
      return false;
    }
  };
};
var semverMatchingFunction = {
  ...matchingFunctions,
  [CONDITION_OPERATORS.EQUAL]: safeSemverCompare((conditionValue, traitValue) => semver.eq(traitValue, conditionValue)),
  [CONDITION_OPERATORS.GREATER_THAN]: safeSemverCompare((conditionValue, traitValue) => semver.gt(traitValue, conditionValue)),
  [CONDITION_OPERATORS.GREATER_THAN_INCLUSIVE]: safeSemverCompare((conditionValue, traitValue) => semver.gte(traitValue, conditionValue)),
  [CONDITION_OPERATORS.LESS_THAN]: safeSemverCompare((conditionValue, traitValue) => semver.lt(traitValue, conditionValue)),
  [CONDITION_OPERATORS.LESS_THAN_INCLUSIVE]: safeSemverCompare((conditionValue, traitValue) => semver.lte(traitValue, conditionValue))
};
var getMatchingFunctions = (semver2) => semver2 ? semverMatchingFunction : matchingFunctions;
var SegmentConditionModel = class {
  EXCEPTION_OPERATOR_METHODS = {
    [NOT_CONTAINS]: "evaluateNotContains",
    [REGEX]: "evaluateRegex",
    [MODULO]: "evaluateModulo",
    [IN]: "evaluateIn"
  };
  operator;
  value;
  property;
  constructor(operator, value, property) {
    this.operator = operator;
    this.value = value;
    this.property = property;
  }
  matchesTraitValue(traitValue) {
    const evaluators = {
      evaluateNotContains: (traitValue2) => {
        return typeof traitValue2 == "string" && !!this.value && !traitValue2.includes(this.value?.toString());
      },
      evaluateRegex: (traitValue2) => {
        try {
          if (!this.value) {
            return false;
          }
          const regex = new RegExp(this.value?.toString());
          return !!traitValue2?.toString().match(regex);
        } catch {
          return false;
        }
      },
      evaluateModulo: (traitValue2) => {
        const parsedTraitValue = parseFloat(traitValue2);
        if (isNaN(parsedTraitValue) || !this.value) {
          return false;
        }
        const parts = this.value.toString().split("|");
        if (parts.length !== 2) {
          return false;
        }
        const divisor = parseFloat(parts[0]);
        const remainder = parseFloat(parts[1]);
        if (isNaN(divisor) || isNaN(remainder) || divisor === 0) {
          return false;
        }
        return parsedTraitValue % divisor === remainder;
      },
      evaluateIn: (traitValue2) => {
        if (!traitValue2 || typeof traitValue2 === "boolean") {
          return false;
        }
        if (Array.isArray(this.value)) {
          return this.value.includes(traitValue2.toString());
        }
        if (typeof this.value === "string") {
          try {
            const parsed = JSON.parse(this.value);
            if (Array.isArray(parsed)) {
              return parsed.includes(traitValue2.toString());
            }
          } catch {
          }
        }
        return this.value?.split(",").includes(traitValue2.toString());
      }
    };
    if (this.EXCEPTION_OPERATOR_METHODS[this.operator]) {
      const evaluatorFunction = evaluators[this.EXCEPTION_OPERATOR_METHODS[this.operator]];
      return evaluatorFunction(traitValue);
    }
    const defaultFunction = (x, y) => false;
    const matchingFunctionSet = getMatchingFunctions(isSemver(this.value));
    const matchingFunction = matchingFunctionSet[this.operator] || defaultFunction;
    const traitType = isSemver(this.value) ? "semver" : typeof traitValue;
    const castToTypeOfTraitValue = getCastingFunction(traitType);
    return matchingFunction(castToTypeOfTraitValue(this.value), traitValue);
  }
};
var SegmentRuleModel = class _SegmentRuleModel {
  type;
  rules = [];
  conditions = [];
  constructor(type) {
    this.type = type;
  }
  static none(iterable) {
    return iterable.filter((e) => !!e).length === 0;
  }
  matchingFunction() {
    return {
      [ANY_RULE]: any,
      [ALL_RULE]: all,
      [NONE_RULE]: _SegmentRuleModel.none
    }[this.type];
  }
};
var SegmentModel = class _SegmentModel {
  id;
  name;
  rules = [];
  featureStates = [];
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }
  static fromSegmentResult(segmentResults, evaluationContext) {
    const segmentModels = [];
    if (!evaluationContext.segments) {
      return [];
    }
    for (const segmentResult of segmentResults) {
      if (segmentResult.metadata?.source === SegmentSource.IDENTITY_OVERRIDE) {
        continue;
      }
      const segmentMetadataId = segmentResult.metadata?.id;
      if (!segmentMetadataId) {
        continue;
      }
      const segmentContext = evaluationContext.segments[segmentMetadataId.toString()];
      if (segmentContext) {
        const segment = new _SegmentModel(segmentMetadataId, segmentContext.name);
        segment.rules = segmentContext.rules.map((rule) => new SegmentRuleModel(rule.type));
        segment.featureStates = _SegmentModel.createFeatureStatesFromOverrides(segmentContext.overrides || []);
        segmentModels.push(segment);
      }
    }
    return segmentModels;
  }
  static createFeatureStatesFromOverrides(overrides) {
    if (!overrides)
      return [];
    return overrides.filter((override) => {
      const overrideMetadataId = override?.metadata?.id;
      return typeof overrideMetadataId === "number";
    }).map((override) => {
      const overrideMetadataId = override.metadata.id;
      const feature = new FeatureModel(overrideMetadataId, override.name, override.variants?.length && override.variants.length > 0 ? CONSTANTS.MULTIVARIATE : CONSTANTS.STANDARD);
      const featureState = new FeatureStateModel(feature, override.enabled, override.priority || 0);
      if (override.value !== void 0) {
        featureState.setValue(override.value);
      }
      if (override.variants && override.variants.length > 0) {
        featureState.multivariateFeatureStateValues = this.createMultivariateValues(override.variants);
      }
      return featureState;
    });
  }
  static createMultivariateValues(variants) {
    return variants.map((variant) => new MultivariateFeatureStateValueModel(new MultivariateFeatureOptionModel(variant.value, variant.id), variant.weight, variant.id));
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/segments/util.js
function buildSegmentConditionModel(segmentConditionJSON) {
  return new SegmentConditionModel(segmentConditionJSON.operator, segmentConditionJSON.value, segmentConditionJSON.property_);
}
function buildSegmentRuleModel(ruleModelJSON) {
  const ruleModel = new SegmentRuleModel(ruleModelJSON.type);
  ruleModel.rules = ruleModelJSON.rules.map((r) => buildSegmentRuleModel(r));
  ruleModel.conditions = ruleModelJSON.conditions.map((c) => buildSegmentConditionModel(c));
  return ruleModel;
}
function buildSegmentModel(segmentModelJSON) {
  const model = new SegmentModel(segmentModelJSON.id, segmentModelJSON.name);
  model.featureStates = segmentModelJSON["feature_states"].map((fs) => buildFeatureStateModel(fs));
  model.rules = segmentModelJSON["rules"].map((r) => buildSegmentRuleModel(r));
  return model;
}
function isSemver(value) {
  return typeof value == "string" && value.endsWith(":semver");
}
function removeSemverSuffix(value) {
  return value.replace(":semver", "");
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/projects/models.js
var ProjectModel = class {
  id;
  name;
  organisation;
  hideDisabledFlags;
  segments = [];
  constructor(id, name, hideDisabledFlags, organization) {
    this.id = id;
    this.name = name;
    this.hideDisabledFlags = hideDisabledFlags;
    this.organisation = organization;
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/projects/util.js
function buildProjectModel(projectJSON) {
  const segments = projectJSON["segments"] ? projectJSON["segments"].map((s) => buildSegmentModel(s)) : [];
  const model = new ProjectModel(projectJSON.id, projectJSON.name, projectJSON.hide_disabled_flags, buildOrganizationModel(projectJSON.organisation));
  model.segments = segments;
  return model;
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/environments/models.js
var EnvironmentModel = class {
  id;
  apiKey;
  project;
  featureStates = [];
  identityOverrides = [];
  name;
  constructor(id, apiKey, project, name) {
    this.id = id;
    this.apiKey = apiKey;
    this.project = project;
    this.name = name;
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/environments/util.js
function buildEnvironmentModel(environmentJSON) {
  const project = buildProjectModel(environmentJSON.project);
  const featureStates = environmentJSON.feature_states.map((fs) => buildFeatureStateModel(fs));
  const environmentModel = new EnvironmentModel(environmentJSON.id, environmentJSON.api_key, project, environmentJSON.name);
  environmentModel.featureStates = featureStates;
  if (!!environmentJSON.identity_overrides) {
    environmentModel.identityOverrides = environmentJSON.identity_overrides.map((identityData) => buildIdentityModel(identityData));
  }
  return environmentModel;
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/analytics.js
var import_pino = __toESM(require_pino(), 1);

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/utils.js
import { createHash as createHash2 } from "crypto";

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/version.js
var SDK_VERSION = "9.5.0";

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/utils.js
var FLAGSMITH_USER_AGENT = "flagsmith-nodejs-sdk";
var FLAGSMITH_UNKNOWN_VERSION = "unknown";
function isTraitConfig(traitValue) {
  return !!traitValue && typeof traitValue == "object" && traitValue.value !== void 0;
}
function generateIdentitiesData(identifier, traits, transient) {
  const traitsGenerated = Object.entries(traits).map(([key, value]) => {
    if (isTraitConfig(value)) {
      return {
        trait_key: key,
        trait_value: value?.value,
        transient: value?.transient
      };
    } else {
      return {
        trait_key: key,
        trait_value: value
      };
    }
  });
  if (transient) {
    return {
      identifier,
      traits: traitsGenerated,
      transient: true
    };
  }
  return {
    identifier,
    traits: traitsGenerated
  };
}
function resolveTraitValues(traits) {
  if (!traits) {
    return null;
  }
  const resolved = {};
  for (const [key, value] of Object.entries(traits)) {
    resolved[key] = isTraitConfig(value) ? value.value : value;
  }
  return Object.keys(resolved).length ? resolved : null;
}
function generateIdentityCacheKey(identifier, traits) {
  if (!traits || Object.keys(traits).length === 0) {
    return `flags-${identifier}`;
  }
  const normalized = [];
  for (const key of Object.keys(traits).sort()) {
    const raw = traits[key];
    const value = isTraitConfig(raw) ? raw.value : raw;
    if (value === void 0)
      continue;
    normalized.push([key, value]);
  }
  if (normalized.length === 0) {
    return `flags-${identifier}`;
  }
  const serialized = JSON.stringify(normalized);
  const hash = createHash2("sha256").update(serialized).digest("hex").substring(0, 16);
  return `flags-${identifier}-${hash}`;
}
var delay = (ms) => new Promise((resolve) => setTimeout(() => resolve(void 0), ms));
var retryFetch = (url, fetchOptions, retries = 3, timeoutMs = 10, retryDelayMs = 1e3, customFetch) => {
  const retryWrapper = async (n) => {
    try {
      return await customFetch(url, {
        ...fetchOptions,
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (e) {
      if (n > 0) {
        await delay(retryDelayMs);
        return await retryWrapper(n - 1);
      } else {
        throw e;
      }
    }
  };
  return retryWrapper(retries);
};
var Deferred = class {
  promise;
  resolvePromise;
  rejectPromise;
  constructor(initial) {
    this.promise = new Promise((resolve, reject) => {
      this.resolvePromise = resolve;
      this.rejectPromise = reject;
    });
  }
  resolve(value) {
    this.resolvePromise(value);
  }
  reject(reason) {
    this.rejectPromise(reason);
  }
};
function getUserAgent() {
  const version = typeof SDK_VERSION === "string" && SDK_VERSION ? SDK_VERSION : FLAGSMITH_UNKNOWN_VERSION;
  return `${FLAGSMITH_USER_AGENT}/${version}`;
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/analytics.js
var ANALYTICS_ENDPOINT = "./analytics/flags/";
var ANALYTICS_TIMER = 10;
var DEFAULT_REQUEST_TIMEOUT_MS = 3e3;
var AnalyticsProcessor = class {
  analyticsUrl;
  environmentKey;
  lastFlushed;
  analyticsData;
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS;
  logger;
  currentFlush;
  customFetch;
  constructor(data) {
    this.analyticsUrl = data.analyticsUrl || data.baseApiUrl + ANALYTICS_ENDPOINT;
    this.environmentKey = data.environmentKey;
    this.lastFlushed = Date.now();
    this.analyticsData = {};
    this.requestTimeoutMs = data.requestTimeoutMs || this.requestTimeoutMs;
    this.logger = data.logger || (0, import_pino.pino)();
    this.customFetch = data.fetch ?? fetch;
  }
  /**
   * Try to flush pending collected data to the Flagsmith analytics API.
   */
  async flush() {
    if (this.currentFlush || !Object.keys(this.analyticsData).length) {
      return;
    }
    try {
      this.currentFlush = this.customFetch(this.analyticsUrl, {
        method: "POST",
        body: JSON.stringify(this.analyticsData),
        signal: AbortSignal.timeout(this.requestTimeoutMs),
        headers: {
          "Content-Type": "application/json",
          "X-Environment-Key": this.environmentKey,
          "User-Agent": getUserAgent()
        }
      });
      await this.currentFlush;
    } catch (error) {
      this.logger.warn("Failed to post analytics to Flagsmith API. Not clearing data, will retry.");
      return;
    } finally {
      this.currentFlush = void 0;
    }
    this.analyticsData = {};
    this.lastFlushed = Date.now();
  }
  /**
   * Track a single evaluation event for a feature.
   *
   * @see FlagsmithConfig.enableAnalytics
   */
  trackFeature(featureName) {
    this.analyticsData[featureName] = (this.analyticsData[featureName] || 0) + 1;
    if (Date.now() - this.lastFlushed > ANALYTICS_TIMER * 1e3) {
      this.flush();
    }
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/errors.js
var FlagsmithClientError = class extends Error {
};
var FlagsmithAPIError = class extends Error {
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/events.js
var import_pino2 = __toESM(require_pino(), 1);
var FLAG_EXPOSURE_EVENT = "$flag_exposure";
var DEFAULT_EVENTS_API_URL = "https://events.api.flagsmith.com/";
var EVENTS_ENDPOINT = "v1/events";
var DEFAULT_MAX_BUFFER = 1e3;
var DEFAULT_FLUSH_INTERVAL_MS = 1e4;
var DEFAULT_REQUEST_TIMEOUT_MS2 = 3e3;
var DEFAULT_RETRY_BACKOFF_MS = 1e3;
var MAX_ATTEMPTS = 3;
var RETRYABLE_STATUSES = [408, 429, 500, 502, 503, 504];
var UNAVAILABLE_STATUSES = [408, 429, 502, 503, 504];
var UNAUTHORISED_STATUSES = [401, 403];
var RESERVED_HEADERS = [
  "content-type",
  "x-environment-key",
  "flagsmith-sdk-user-agent",
  "user-agent"
];
var EventProcessor = class {
  eventsUrl;
  environmentKey;
  customFetch;
  agent;
  customHeaders;
  maxBuffer;
  flushInterval;
  requestTimeoutMs;
  retryBackoffMs;
  logger;
  buffer = [];
  /** Deduplication keys of the exposures in {@link buffer}, kept in sync with it. **/
  seenExposures = /* @__PURE__ */ new Set();
  /** The last flush requested, which every new flush runs after. Never rejects. **/
  flushing = Promise.resolve();
  /** Number of flushes running or queued. **/
  pendingFlushes = 0;
  /** Set while the buffer starts with a batch kept from a failed flush. **/
  hasKeptBatch = false;
  /** Set once {@link stop} has been called. **/
  closed = false;
  interval;
  /** Set once the events API refuses the environment key. **/
  unauthorised = false;
  /** Aborts the request and backoff in flight when {@link stop} times out. **/
  abortController = new AbortController();
  constructor(opts) {
    const eventsApiUrl = opts.eventsApiUrl || DEFAULT_EVENTS_API_URL;
    this.eventsUrl = (eventsApiUrl.endsWith("/") ? eventsApiUrl : `${eventsApiUrl}/`) + EVENTS_ENDPOINT;
    this.environmentKey = opts.environmentKey;
    this.customFetch = opts.fetch;
    this.agent = opts.agent;
    this.customHeaders = Object.fromEntries(Object.entries(opts.customHeaders ?? {}).filter(([name]) => !RESERVED_HEADERS.includes(name.toLowerCase())));
    this.maxBuffer = opts.maxBuffer ?? DEFAULT_MAX_BUFFER;
    this.flushInterval = opts.flushInterval ?? DEFAULT_FLUSH_INTERVAL_MS;
    this.requestTimeoutMs = opts.requestTimeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS2;
    this.retryBackoffMs = opts.retryBackoffMs ?? DEFAULT_RETRY_BACKOFF_MS;
    this.logger = opts.logger || (0, import_pino2.pino)();
  }
  /**
   * Buffer a custom event.
   */
  trackEvent(args) {
    this.bufferEvent({
      event: args.event,
      featureName: null,
      identifier: args.identifier,
      value: args.value,
      traits: args.traits,
      metadata: args.metadata
    });
  }
  /**
   * Buffer a {@link FLAG_EXPOSURE_EVENT} for a feature.
   *
   * Exposures that are identical to one already buffered in this flush window are discarded.
   */
  trackExposureEvent(args) {
    this.bufferEvent({
      event: FLAG_EXPOSURE_EVENT,
      featureName: args.featureName,
      identifier: args.identifier,
      value: args.value,
      traits: args.traits,
      metadata: args.metadata
    });
  }
  /**
   * Post all buffered events to the Flagsmith events API.
   *
   * Runs after the flushes requested before it, so it resolves once every event tracked before
   * the call has been sent, dropped, or kept for the next flush because the events API is
   * unavailable. Never rejects. Does nothing once the processor is stopped.
   */
  flush() {
    if (this.closed) {
      this.logger.warn("Not flushing events: the event processor is closed.");
      return this.flushing;
    }
    return this.queueFlush();
  }
  /**
   * Queue a flush after the flushes already requested. With none, it takes the buffer at once.
   */
  queueFlush() {
    const run = () => this.sendBuffer().finally(() => this.pendingFlushes--);
    const flush = this.pendingFlushes++ === 0 ? run() : this.flushing.then(run);
    this.flushing = flush;
    return flush;
  }
  /**
   * Start flushing events every {@link EventProcessorOptions.flushInterval} milliseconds.
   *
   * The timer is unref'd, so it never keeps the process alive on its own.
   */
  start() {
    if (this.interval || this.flushInterval <= 0 || this.closed) {
      return;
    }
    this.interval = setInterval(() => {
      if (this.pendingFlushes === 0) {
        this.flush();
      }
    }, this.flushInterval);
    this.interval.unref?.();
  }
  /**
   * Stop the flush timer and post any remaining events. The processor ignores events tracked and
   * flushes requested afterwards.
   *
   * @param timeoutMs? how long to wait for the events to be sent. Once it has passed, the request
   * in flight is aborted, its events are lost, and this resolves. Waits for the flush to complete
   * if not set.
   */
  async stop(timeoutMs) {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = void 0;
    }
    if (this.closed) {
      return;
    }
    this.closed = true;
    const flush = this.queueFlush();
    if (timeoutMs === void 0) {
      return flush;
    }
    let timer;
    const timedOut = new Promise((resolve) => {
      timer = setTimeout(() => resolve(true), timeoutMs);
    });
    const expired = await Promise.race([flush.then(() => false), timedOut]);
    clearTimeout(timer);
    if (expired) {
      this.abortController.abort();
      try {
        this.logger.warn(`Could not send the buffered events to the Flagsmith events API within ${timeoutMs}ms. Dropping them.`);
      } catch {
      }
    }
  }
  bufferEvent(args) {
    if (this.unauthorised) {
      return;
    }
    if (this.closed) {
      this.logger.warn(`Not recording the "${args.event}" event: the event processor is closed.`);
      return;
    }
    try {
      const value = args.value != null ? String(args.value) : null;
      const metadata = {
        ...args.metadata ?? {},
        sdk_version: SDK_VERSION
      };
      const event = {
        event: args.event,
        feature_name: args.featureName,
        identifier: args.identifier,
        value,
        traits: args.traits,
        metadata,
        timestamp: Date.now()
      };
      const exposureKey = exposureKeyOf(event);
      if (exposureKey !== void 0 && this.seenExposures.has(exposureKey)) {
        this.logger.debug(`Skipping duplicate exposure for feature "${args.featureName}" in this flush window.`);
        return;
      }
      if (this.buffer.length >= this.maxBuffer) {
        if (this.pendingFlushes === 0 && !this.hasKeptBatch) {
          this.flush();
        } else {
          this.forgetExposures([this.buffer.shift()]);
          this.logger.warn(`The events buffer is full (${this.maxBuffer} events) while a batch is in flight or kept. Dropping its oldest event.`);
        }
      }
      if (exposureKey !== void 0) {
        this.seenExposures.add(exposureKey);
      }
      this.buffer.push(event);
    } catch (error) {
      this.logger.warn(error, `Failed to record the "${args.event}" event.`);
    }
  }
  /**
   * Post the buffered events as one batch, and keep them for the next flush if the events API is
   * unavailable.
   */
  async sendBuffer() {
    if (!this.buffer.length || this.unauthorised) {
      return;
    }
    const events = this.buffer;
    this.buffer = [];
    this.seenExposures.clear();
    try {
      const outcome = await this.postEvents(events);
      this.hasKeptBatch = outcome === "kept";
      if (outcome === "kept") {
        this.restoreKeptBatch(events);
      } else if (outcome === "unauthorised") {
        this.unauthorised = true;
        this.buffer = [];
        this.seenExposures.clear();
        if (this.interval) {
          clearInterval(this.interval);
          this.interval = void 0;
        }
      }
    } catch (error) {
    }
  }
  /**
   * Put a kept batch back ahead of the events tracked since, within the buffer's capacity.
   *
   * An exposure tracked during the flush may duplicate one in the batch: the batch's copy is kept.
   */
  restoreKeptBatch(events) {
    const merged = [...events, ...this.buffer];
    this.buffer = [];
    this.seenExposures.clear();
    for (const event of merged) {
      const key = exposureKeyOf(event);
      if (key !== void 0) {
        if (this.seenExposures.has(key)) {
          continue;
        }
        this.seenExposures.add(key);
      }
      this.buffer.push(event);
    }
    const overflow = this.buffer.length - this.maxBuffer;
    if (overflow > 0) {
      this.forgetExposures(this.buffer.splice(0, overflow));
      this.logger.warn(`The events buffer is full (${this.maxBuffer} events). Dropping its ${overflow} oldest events.`);
    }
  }
  /** Stop deduplicating against exposures that have left the buffer without being sent. **/
  forgetExposures(events) {
    for (const event of events) {
      const key = exposureKeyOf(event);
      if (key !== void 0) {
        this.seenExposures.delete(key);
      }
    }
  }
  /**
   * Post a batch, retrying it after a network error, a timeout or a {@link RETRYABLE_STATUSES} status.
   */
  async postEvents(events) {
    const abortSignal = this.abortController.signal;
    for (let attempt = 1; ; attempt++) {
      if (abortSignal.aborted) {
        return "dropped";
      }
      let reason;
      let unavailable = true;
      const request = new AbortController();
      const giveUp = () => request.abort();
      const timeout = setTimeout(giveUp, this.requestTimeoutMs);
      abortSignal.addEventListener("abort", giveUp);
      try {
        const init = {
          dispatcher: this.agent,
          method: "POST",
          body: JSON.stringify({ events }),
          signal: request.signal,
          headers: {
            // Custom headers first: the SDK's own headers must not be overridden.
            ...this.customHeaders,
            "Content-Type": "application/json; charset=utf-8",
            "X-Environment-Key": this.environmentKey,
            // The events pipeline reads the SDK language and version from this header.
            "Flagsmith-SDK-User-Agent": getUserAgent(),
            "User-Agent": getUserAgent()
          }
        };
        const response = await this.customFetch(this.eventsUrl, init);
        const status = response.status;
        if (status >= 200 && status < 300) {
          return "sent";
        }
        if (UNAUTHORISED_STATUSES.includes(status)) {
          this.logger.error(`Flagsmith events API refused the environment key with status ${status}. Dropping ${events.length} events and no longer tracking events.`);
          return "unauthorised";
        }
        unavailable = UNAVAILABLE_STATUSES.includes(status);
        if (!RETRYABLE_STATUSES.includes(status)) {
          this.logger.warn(`Flagsmith events API rejected ${events.length} events with status ${status}. Dropping them.`);
          return "dropped";
        }
        reason = `status ${status}`;
      } catch (error) {
        reason = String(error);
      } finally {
        clearTimeout(timeout);
        abortSignal.removeEventListener("abort", giveUp);
      }
      if (abortSignal.aborted) {
        return "dropped";
      }
      if (attempt === MAX_ATTEMPTS) {
        if (unavailable) {
          this.logger.warn(`Failed to post ${events.length} events to the Flagsmith events API (${reason}). Keeping them for the next flush.`);
          return "kept";
        }
        this.logger.warn(`Failed to post ${events.length} events to the Flagsmith events API (${reason}). Dropping them.`);
        return "dropped";
      }
      await abortableDelay(Math.random() * this.retryBackoffMs * 2 ** (attempt - 1), abortSignal);
    }
  }
};
function exposureKeyOf(event) {
  if (event.event !== FLAG_EXPOSURE_EVENT) {
    return void 0;
  }
  return JSON.stringify([
    event.event,
    event.feature_name,
    event.identifier,
    event.value,
    event.metadata["experiment_id"] ?? null
  ]);
}
function abortableDelay(ms, signal) {
  return new Promise((resolve) => {
    if (signal.aborted) {
      return resolve();
    }
    const done = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener("abort", done);
  });
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/models.js
var BaseFlag = class {
  /**
   * Indicates whether this feature is enabled.
   */
  enabled;
  /**
   * An optional {@link FlagValue} for this feature.
   */
  value;
  /**
   * If true, the state for this feature was determined by a default flag handler. See {@link DefaultFlag}.
   */
  isDefault;
  constructor(value, enabled, isDefault) {
    this.value = value;
    this.enabled = enabled;
    this.isDefault = isDefault;
  }
};
var ExperimentMetadata = class _ExperimentMetadata {
  /**
   * An identifier for this experiment, unique in a single Flagsmith installation.
   */
  id;
  /**
   * The name of this experiment, as shown in the Flagsmith dashboard.
   */
  name;
  /**
   * Whether this identity is enrolled in the experiment. A {@link Flag.variant} alone cannot tell:
   * an identity outside the experiment's rollout is still bucketed into a variant.
   */
  inExperiment;
  constructor(params) {
    this.id = params.id;
    this.name = params.name;
    this.inExperiment = params.inExperiment;
  }
  /**
   * Build an {@link ExperimentMetadata} from the `metadata` object of an API flag.
   *
   * @param metadata The `metadata` value of an API flag. Keys other than `experiment` are ignored.
   * @returns `undefined` if no usable experiment is present.
   */
  static fromAPIMetadata(metadata) {
    if (!metadata || typeof metadata !== "object") {
      return void 0;
    }
    const experiment = metadata["experiment"];
    if (!experiment || typeof experiment !== "object") {
      return void 0;
    }
    const id = experiment["id"];
    const name = experiment["name"];
    if (id === void 0 || id === null || name === void 0 || name === null) {
      return void 0;
    }
    return new _ExperimentMetadata({
      id,
      name,
      inExperiment: !!experiment["in_experiment"]
    });
  }
};
var Flag = class _Flag extends BaseFlag {
  /**
   * An identifier for this feature, unique in a single Flagsmith installation.
   */
  featureId;
  /**
   * The programmatic name for this feature, unique per Flagsmith project.
   */
  featureName;
  /**
   * Why the flag was evaluated to its value, e.g. `STATIC`, `DEFAULT`,
   * `TARGETING_MATCH; segment=premium_users` or `SPLIT; weight=50`.
   */
  reason;
  /**
   * The variant key this identity was bucketed into. Set by identity evaluation only.
   */
  variant;
  /**
   * The experiment running on this feature, if any. Set by identity evaluation only.
   */
  experiment;
  constructor(params) {
    super(params.value, params.enabled, !!params.isDefault);
    this.featureId = params.featureId;
    this.featureName = params.featureName;
    this.reason = params.reason;
    this.variant = params.variant;
    this.experiment = params.experiment;
  }
  static fromFeatureStateModel(fsm, identityId) {
    return new _Flag({
      value: fsm.getValue(identityId),
      enabled: fsm.enabled,
      featureId: fsm.feature.id,
      featureName: fsm.feature.name
    });
  }
  static fromAPIFlag(flagData) {
    return new _Flag({
      enabled: flagData["enabled"],
      value: flagData["feature_state_value"] ?? flagData["value"],
      featureId: flagData["feature"]["id"],
      featureName: flagData["feature"]["name"],
      reason: flagData["reason"],
      variant: flagData["variant"],
      experiment: ExperimentMetadata.fromAPIMetadata(flagData["metadata"])
    });
  }
};
var Flags = class _Flags {
  flags = {};
  defaultFlagHandler;
  analyticsProcessor;
  constructor(data) {
    this.flags = data.flags;
    this.defaultFlagHandler = data.defaultFlagHandler;
    this.analyticsProcessor = data.analyticsProcessor;
  }
  static fromEvaluationResult(evaluationResult, defaultFlagHandler, analyticsProcessor) {
    const flags = {};
    for (const flag of Object.values(evaluationResult.flags)) {
      const flagMetadataId = flag.metadata?.id;
      if (!flagMetadataId) {
        throw new Error(`FlagResult metadata.id is missing for feature "${flag.name}". This indicates a bug in the SDK, please report it.`);
      }
      flags[flag.name] = new Flag({
        enabled: flag.enabled,
        value: flag.value ?? null,
        featureId: flagMetadataId,
        featureName: flag.name,
        reason: flag.reason,
        variant: flag.variant ?? void 0,
        experiment: ExperimentMetadata.fromAPIMetadata(flag.metadata)
      });
    }
    return new _Flags({
      flags,
      defaultFlagHandler,
      analyticsProcessor
    });
  }
  static fromFeatureStateModels(data) {
    const flags = {};
    for (const fs of data.featureStates) {
      flags[fs.feature.name] = Flag.fromFeatureStateModel(fs, data.identityID);
    }
    return new _Flags({
      flags,
      defaultFlagHandler: data.defaultFlagHandler,
      analyticsProcessor: data.analyticsProcessor
    });
  }
  static fromAPIFlags(data) {
    const flags = {};
    for (const flagData of data.apiFlags) {
      flags[flagData["feature"]["name"]] = Flag.fromAPIFlag(flagData);
    }
    return new _Flags({
      flags,
      defaultFlagHandler: data.defaultFlagHandler,
      analyticsProcessor: data.analyticsProcessor
    });
  }
  allFlags() {
    return Object.values(this.flags);
  }
  getFlag(featureName) {
    const flag = this.flags[featureName];
    if (!flag) {
      if (this.defaultFlagHandler) {
        return this.defaultFlagHandler(featureName);
      }
      return { enabled: false, isDefault: true, value: void 0 };
    }
    if (this.analyticsProcessor && flag.featureId) {
      this.analyticsProcessor.trackFeature(flag.featureName);
    }
    return flag;
  }
  getFeatureValue(featureName) {
    return this.getFlag(featureName).value;
  }
  isFeatureEnabled(featureName) {
    return this.getFlag(featureName).enabled;
  }
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/polling_manager.js
var EnvironmentDataPollingManager = class {
  interval;
  main;
  refreshIntervalSeconds;
  logger;
  constructor(main, refreshIntervalSeconds, logger) {
    this.main = main;
    this.refreshIntervalSeconds = refreshIntervalSeconds;
    this.logger = logger;
  }
  start() {
    const updateEnvironment = () => {
      if (this.interval)
        clearInterval(this.interval);
      this.interval = setInterval(async () => {
        try {
          await this.main.updateEnvironment();
        } catch (error) {
          this.logger.error(error, "failed to poll environment");
        }
      }, this.refreshIntervalSeconds * 1e3);
    };
    updateEnvironment();
  }
  stop() {
    if (!this.interval) {
      return;
    }
    clearInterval(this.interval);
  }
};

// ../../node_modules/.pnpm/jsonpath-plus@10.4.0/node_modules/jsonpath-plus/dist/index-node-esm.js
import vm from "vm";
var Hooks = class {
  /**
   * @callback HookCallback
   * @this {*|Jsep} this
   * @param {Jsep} env
   * @returns: void
   */
  /**
   * Adds the given callback to the list of callbacks for the given hook.
   *
   * The callback will be invoked when the hook it is registered for is run.
   *
   * One callback function can be registered to multiple hooks and the same hook multiple times.
   *
   * @param {string|object} name The name of the hook, or an object of callbacks keyed by name
   * @param {HookCallback|boolean} callback The callback function which is given environment variables.
   * @param {?boolean} [first=false] Will add the hook to the top of the list (defaults to the bottom)
   * @public
   */
  add(name, callback, first) {
    if (typeof arguments[0] != "string") {
      for (let name2 in arguments[0]) {
        this.add(name2, arguments[0][name2], arguments[1]);
      }
    } else {
      (Array.isArray(name) ? name : [name]).forEach(function(name2) {
        this[name2] = this[name2] || [];
        if (callback) {
          this[name2][first ? "unshift" : "push"](callback);
        }
      }, this);
    }
  }
  /**
   * Runs a hook invoking all registered callbacks with the given environment variables.
   *
   * Callbacks will be invoked synchronously and in the order in which they were registered.
   *
   * @param {string} name The name of the hook.
   * @param {Object<string, any>} env The environment variables of the hook passed to all callbacks registered.
   * @public
   */
  run(name, env) {
    this[name] = this[name] || [];
    this[name].forEach(function(callback) {
      callback.call(env && env.context ? env.context : env, env);
    });
  }
};
var Plugins = class {
  constructor(jsep2) {
    this.jsep = jsep2;
    this.registered = {};
  }
  /**
   * @callback PluginSetup
   * @this {Jsep} jsep
   * @returns: void
   */
  /**
   * Adds the given plugin(s) to the registry
   *
   * @param {object} plugins
   * @param {string} plugins.name The name of the plugin
   * @param {PluginSetup} plugins.init The init function
   * @public
   */
  register(...plugins) {
    plugins.forEach((plugin2) => {
      if (typeof plugin2 !== "object" || !plugin2.name || !plugin2.init) {
        throw new Error("Invalid JSEP plugin format");
      }
      if (this.registered[plugin2.name]) {
        return;
      }
      plugin2.init(this.jsep);
      this.registered[plugin2.name] = plugin2;
    });
  }
};
var Jsep = class _Jsep {
  /**
   * @returns {string}
   */
  static get version() {
    return "1.4.0";
  }
  /**
   * @returns {string}
   */
  static toString() {
    return "JavaScript Expression Parser (JSEP) v" + _Jsep.version;
  }
  // ==================== CONFIG ================================
  /**
   * @method addUnaryOp
   * @param {string} op_name The name of the unary op to add
   * @returns {Jsep}
   */
  static addUnaryOp(op_name) {
    _Jsep.max_unop_len = Math.max(op_name.length, _Jsep.max_unop_len);
    _Jsep.unary_ops[op_name] = 1;
    return _Jsep;
  }
  /**
   * @method jsep.addBinaryOp
   * @param {string} op_name The name of the binary op to add
   * @param {number} precedence The precedence of the binary op (can be a float). Higher number = higher precedence
   * @param {boolean} [isRightAssociative=false] whether operator is right-associative
   * @returns {Jsep}
   */
  static addBinaryOp(op_name, precedence, isRightAssociative) {
    _Jsep.max_binop_len = Math.max(op_name.length, _Jsep.max_binop_len);
    _Jsep.binary_ops[op_name] = precedence;
    if (isRightAssociative) {
      _Jsep.right_associative.add(op_name);
    } else {
      _Jsep.right_associative.delete(op_name);
    }
    return _Jsep;
  }
  /**
   * @method addIdentifierChar
   * @param {string} char The additional character to treat as a valid part of an identifier
   * @returns {Jsep}
   */
  static addIdentifierChar(char) {
    _Jsep.additional_identifier_chars.add(char);
    return _Jsep;
  }
  /**
   * @method addLiteral
   * @param {string} literal_name The name of the literal to add
   * @param {*} literal_value The value of the literal
   * @returns {Jsep}
   */
  static addLiteral(literal_name, literal_value) {
    _Jsep.literals[literal_name] = literal_value;
    return _Jsep;
  }
  /**
   * @method removeUnaryOp
   * @param {string} op_name The name of the unary op to remove
   * @returns {Jsep}
   */
  static removeUnaryOp(op_name) {
    delete _Jsep.unary_ops[op_name];
    if (op_name.length === _Jsep.max_unop_len) {
      _Jsep.max_unop_len = _Jsep.getMaxKeyLen(_Jsep.unary_ops);
    }
    return _Jsep;
  }
  /**
   * @method removeAllUnaryOps
   * @returns {Jsep}
   */
  static removeAllUnaryOps() {
    _Jsep.unary_ops = {};
    _Jsep.max_unop_len = 0;
    return _Jsep;
  }
  /**
   * @method removeIdentifierChar
   * @param {string} char The additional character to stop treating as a valid part of an identifier
   * @returns {Jsep}
   */
  static removeIdentifierChar(char) {
    _Jsep.additional_identifier_chars.delete(char);
    return _Jsep;
  }
  /**
   * @method removeBinaryOp
   * @param {string} op_name The name of the binary op to remove
   * @returns {Jsep}
   */
  static removeBinaryOp(op_name) {
    delete _Jsep.binary_ops[op_name];
    if (op_name.length === _Jsep.max_binop_len) {
      _Jsep.max_binop_len = _Jsep.getMaxKeyLen(_Jsep.binary_ops);
    }
    _Jsep.right_associative.delete(op_name);
    return _Jsep;
  }
  /**
   * @method removeAllBinaryOps
   * @returns {Jsep}
   */
  static removeAllBinaryOps() {
    _Jsep.binary_ops = {};
    _Jsep.max_binop_len = 0;
    return _Jsep;
  }
  /**
   * @method removeLiteral
   * @param {string} literal_name The name of the literal to remove
   * @returns {Jsep}
   */
  static removeLiteral(literal_name) {
    delete _Jsep.literals[literal_name];
    return _Jsep;
  }
  /**
   * @method removeAllLiterals
   * @returns {Jsep}
   */
  static removeAllLiterals() {
    _Jsep.literals = {};
    return _Jsep;
  }
  // ==================== END CONFIG ============================
  /**
   * @returns {string}
   */
  get char() {
    return this.expr.charAt(this.index);
  }
  /**
   * @returns {number}
   */
  get code() {
    return this.expr.charCodeAt(this.index);
  }
  /**
   * @param {string} expr a string with the passed in express
   * @returns Jsep
   */
  constructor(expr) {
    this.expr = expr;
    this.index = 0;
  }
  /**
   * static top-level parser
   * @returns {jsep.Expression}
   */
  static parse(expr) {
    return new _Jsep(expr).parse();
  }
  /**
   * Get the longest key length of any object
   * @param {object} obj
   * @returns {number}
   */
  static getMaxKeyLen(obj2) {
    return Math.max(0, ...Object.keys(obj2).map((k) => k.length));
  }
  /**
   * `ch` is a character code in the next three functions
   * @param {number} ch
   * @returns {boolean}
   */
  static isDecimalDigit(ch) {
    return ch >= 48 && ch <= 57;
  }
  /**
   * Returns the precedence of a binary operator or `0` if it isn't a binary operator. Can be float.
   * @param {string} op_val
   * @returns {number}
   */
  static binaryPrecedence(op_val) {
    return _Jsep.binary_ops[op_val] || 0;
  }
  /**
   * Looks for start of identifier
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierStart(ch) {
    return ch >= 65 && ch <= 90 || // A...Z
    ch >= 97 && ch <= 122 || // a...z
    ch >= 128 && !_Jsep.binary_ops[String.fromCharCode(ch)] || // any non-ASCII that is not an operator
    _Jsep.additional_identifier_chars.has(String.fromCharCode(ch));
  }
  /**
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierPart(ch) {
    return _Jsep.isIdentifierStart(ch) || _Jsep.isDecimalDigit(ch);
  }
  /**
   * throw error at index of the expression
   * @param {string} message
   * @throws
   */
  throwError(message) {
    const error = new Error(message + " at character " + this.index);
    error.index = this.index;
    error.description = message;
    throw error;
  }
  /**
   * Run a given hook
   * @param {string} name
   * @param {jsep.Expression|false} [node]
   * @returns {?jsep.Expression}
   */
  runHook(name, node) {
    if (_Jsep.hooks[name]) {
      const env = {
        context: this,
        node
      };
      _Jsep.hooks.run(name, env);
      return env.node;
    }
    return node;
  }
  /**
   * Runs a given hook until one returns a node
   * @param {string} name
   * @returns {?jsep.Expression}
   */
  searchHook(name) {
    if (_Jsep.hooks[name]) {
      const env = {
        context: this
      };
      _Jsep.hooks[name].find(function(callback) {
        callback.call(env.context, env);
        return env.node;
      });
      return env.node;
    }
  }
  /**
   * Push `index` up to the next non-space character
   */
  gobbleSpaces() {
    let ch = this.code;
    while (ch === _Jsep.SPACE_CODE || ch === _Jsep.TAB_CODE || ch === _Jsep.LF_CODE || ch === _Jsep.CR_CODE) {
      ch = this.expr.charCodeAt(++this.index);
    }
    this.runHook("gobble-spaces");
  }
  /**
   * Top-level method to parse all expressions and returns compound or single node
   * @returns {jsep.Expression}
   */
  parse() {
    this.runHook("before-all");
    const nodes = this.gobbleExpressions();
    const node = nodes.length === 1 ? nodes[0] : {
      type: _Jsep.COMPOUND,
      body: nodes
    };
    return this.runHook("after-all", node);
  }
  /**
   * top-level parser (but can be reused within as well)
   * @param {number} [untilICode]
   * @returns {jsep.Expression[]}
   */
  gobbleExpressions(untilICode) {
    let nodes = [], ch_i, node;
    while (this.index < this.expr.length) {
      ch_i = this.code;
      if (ch_i === _Jsep.SEMCOL_CODE || ch_i === _Jsep.COMMA_CODE) {
        this.index++;
      } else {
        if (node = this.gobbleExpression()) {
          nodes.push(node);
        } else if (this.index < this.expr.length) {
          if (ch_i === untilICode) {
            break;
          }
          this.throwError('Unexpected "' + this.char + '"');
        }
      }
    }
    return nodes;
  }
  /**
   * The main parsing function.
   * @returns {?jsep.Expression}
   */
  gobbleExpression() {
    const node = this.searchHook("gobble-expression") || this.gobbleBinaryExpression();
    this.gobbleSpaces();
    return this.runHook("after-expression", node);
  }
  /**
   * Search for the operation portion of the string (e.g. `+`, `===`)
   * Start by taking the longest possible binary operations (3 characters: `===`, `!==`, `>>>`)
   * and move down from 3 to 2 to 1 character until a matching binary operation is found
   * then, return that binary operation
   * @returns {string|boolean}
   */
  gobbleBinaryOp() {
    this.gobbleSpaces();
    let to_check = this.expr.substr(this.index, _Jsep.max_binop_len);
    let tc_len = to_check.length;
    while (tc_len > 0) {
      if (_Jsep.binary_ops.hasOwnProperty(to_check) && (!_Jsep.isIdentifierStart(this.code) || this.index + to_check.length < this.expr.length && !_Jsep.isIdentifierPart(this.expr.charCodeAt(this.index + to_check.length)))) {
        this.index += tc_len;
        return to_check;
      }
      to_check = to_check.substr(0, --tc_len);
    }
    return false;
  }
  /**
   * This function is responsible for gobbling an individual expression,
   * e.g. `1`, `1+2`, `a+(b*2)-Math.sqrt(2)`
   * @returns {?jsep.BinaryExpression}
   */
  gobbleBinaryExpression() {
    let node, biop, prec, stack, biop_info, left, right, i, cur_biop;
    left = this.gobbleToken();
    if (!left) {
      return left;
    }
    biop = this.gobbleBinaryOp();
    if (!biop) {
      return left;
    }
    biop_info = {
      value: biop,
      prec: _Jsep.binaryPrecedence(biop),
      right_a: _Jsep.right_associative.has(biop)
    };
    right = this.gobbleToken();
    if (!right) {
      this.throwError("Expected expression after " + biop);
    }
    stack = [left, biop_info, right];
    while (biop = this.gobbleBinaryOp()) {
      prec = _Jsep.binaryPrecedence(biop);
      if (prec === 0) {
        this.index -= biop.length;
        break;
      }
      biop_info = {
        value: biop,
        prec,
        right_a: _Jsep.right_associative.has(biop)
      };
      cur_biop = biop;
      const comparePrev = (prev) => biop_info.right_a && prev.right_a ? prec > prev.prec : prec <= prev.prec;
      while (stack.length > 2 && comparePrev(stack[stack.length - 2])) {
        right = stack.pop();
        biop = stack.pop().value;
        left = stack.pop();
        node = {
          type: _Jsep.BINARY_EXP,
          operator: biop,
          left,
          right
        };
        stack.push(node);
      }
      node = this.gobbleToken();
      if (!node) {
        this.throwError("Expected expression after " + cur_biop);
      }
      stack.push(biop_info, node);
    }
    i = stack.length - 1;
    node = stack[i];
    while (i > 1) {
      node = {
        type: _Jsep.BINARY_EXP,
        operator: stack[i - 1].value,
        left: stack[i - 2],
        right: node
      };
      i -= 2;
    }
    return node;
  }
  /**
   * An individual part of a binary expression:
   * e.g. `foo.bar(baz)`, `1`, `"abc"`, `(a % 2)` (because it's in parenthesis)
   * @returns {boolean|jsep.Expression}
   */
  gobbleToken() {
    let ch, to_check, tc_len, node;
    this.gobbleSpaces();
    node = this.searchHook("gobble-token");
    if (node) {
      return this.runHook("after-token", node);
    }
    ch = this.code;
    if (_Jsep.isDecimalDigit(ch) || ch === _Jsep.PERIOD_CODE) {
      return this.gobbleNumericLiteral();
    }
    if (ch === _Jsep.SQUOTE_CODE || ch === _Jsep.DQUOTE_CODE) {
      node = this.gobbleStringLiteral();
    } else if (ch === _Jsep.OBRACK_CODE) {
      node = this.gobbleArray();
    } else {
      to_check = this.expr.substr(this.index, _Jsep.max_unop_len);
      tc_len = to_check.length;
      while (tc_len > 0) {
        if (_Jsep.unary_ops.hasOwnProperty(to_check) && (!_Jsep.isIdentifierStart(this.code) || this.index + to_check.length < this.expr.length && !_Jsep.isIdentifierPart(this.expr.charCodeAt(this.index + to_check.length)))) {
          this.index += tc_len;
          const argument = this.gobbleToken();
          if (!argument) {
            this.throwError("missing unaryOp argument");
          }
          return this.runHook("after-token", {
            type: _Jsep.UNARY_EXP,
            operator: to_check,
            argument,
            prefix: true
          });
        }
        to_check = to_check.substr(0, --tc_len);
      }
      if (_Jsep.isIdentifierStart(ch)) {
        node = this.gobbleIdentifier();
        if (_Jsep.literals.hasOwnProperty(node.name)) {
          node = {
            type: _Jsep.LITERAL,
            value: _Jsep.literals[node.name],
            raw: node.name
          };
        } else if (node.name === _Jsep.this_str) {
          node = {
            type: _Jsep.THIS_EXP
          };
        }
      } else if (ch === _Jsep.OPAREN_CODE) {
        node = this.gobbleGroup();
      }
    }
    if (!node) {
      return this.runHook("after-token", false);
    }
    node = this.gobbleTokenProperty(node);
    return this.runHook("after-token", node);
  }
  /**
   * Gobble properties of of identifiers/strings/arrays/groups.
   * e.g. `foo`, `bar.baz`, `foo['bar'].baz`
   * It also gobbles function calls:
   * e.g. `Math.acos(obj.angle)`
   * @param {jsep.Expression} node
   * @returns {jsep.Expression}
   */
  gobbleTokenProperty(node) {
    this.gobbleSpaces();
    let ch = this.code;
    while (ch === _Jsep.PERIOD_CODE || ch === _Jsep.OBRACK_CODE || ch === _Jsep.OPAREN_CODE || ch === _Jsep.QUMARK_CODE) {
      let optional;
      if (ch === _Jsep.QUMARK_CODE) {
        if (this.expr.charCodeAt(this.index + 1) !== _Jsep.PERIOD_CODE) {
          break;
        }
        optional = true;
        this.index += 2;
        this.gobbleSpaces();
        ch = this.code;
      }
      this.index++;
      if (ch === _Jsep.OBRACK_CODE) {
        node = {
          type: _Jsep.MEMBER_EXP,
          computed: true,
          object: node,
          property: this.gobbleExpression()
        };
        if (!node.property) {
          this.throwError('Unexpected "' + this.char + '"');
        }
        this.gobbleSpaces();
        ch = this.code;
        if (ch !== _Jsep.CBRACK_CODE) {
          this.throwError("Unclosed [");
        }
        this.index++;
      } else if (ch === _Jsep.OPAREN_CODE) {
        node = {
          type: _Jsep.CALL_EXP,
          "arguments": this.gobbleArguments(_Jsep.CPAREN_CODE),
          callee: node
        };
      } else if (ch === _Jsep.PERIOD_CODE || optional) {
        if (optional) {
          this.index--;
        }
        this.gobbleSpaces();
        node = {
          type: _Jsep.MEMBER_EXP,
          computed: false,
          object: node,
          property: this.gobbleIdentifier()
        };
      }
      if (optional) {
        node.optional = true;
      }
      this.gobbleSpaces();
      ch = this.code;
    }
    return node;
  }
  /**
   * Parse simple numeric literals: `12`, `3.4`, `.5`. Do this by using a string to
   * keep track of everything in the numeric literal and then calling `parseFloat` on that string
   * @returns {jsep.Literal}
   */
  gobbleNumericLiteral() {
    let number = "", ch, chCode;
    while (_Jsep.isDecimalDigit(this.code)) {
      number += this.expr.charAt(this.index++);
    }
    if (this.code === _Jsep.PERIOD_CODE) {
      number += this.expr.charAt(this.index++);
      while (_Jsep.isDecimalDigit(this.code)) {
        number += this.expr.charAt(this.index++);
      }
    }
    ch = this.char;
    if (ch === "e" || ch === "E") {
      number += this.expr.charAt(this.index++);
      ch = this.char;
      if (ch === "+" || ch === "-") {
        number += this.expr.charAt(this.index++);
      }
      while (_Jsep.isDecimalDigit(this.code)) {
        number += this.expr.charAt(this.index++);
      }
      if (!_Jsep.isDecimalDigit(this.expr.charCodeAt(this.index - 1))) {
        this.throwError("Expected exponent (" + number + this.char + ")");
      }
    }
    chCode = this.code;
    if (_Jsep.isIdentifierStart(chCode)) {
      this.throwError("Variable names cannot start with a number (" + number + this.char + ")");
    } else if (chCode === _Jsep.PERIOD_CODE || number.length === 1 && number.charCodeAt(0) === _Jsep.PERIOD_CODE) {
      this.throwError("Unexpected period");
    }
    return {
      type: _Jsep.LITERAL,
      value: parseFloat(number),
      raw: number
    };
  }
  /**
   * Parses a string literal, staring with single or double quotes with basic support for escape codes
   * e.g. `"hello world"`, `'this is\nJSEP'`
   * @returns {jsep.Literal}
   */
  gobbleStringLiteral() {
    let str2 = "";
    const startIndex = this.index;
    const quote = this.expr.charAt(this.index++);
    let closed = false;
    while (this.index < this.expr.length) {
      let ch = this.expr.charAt(this.index++);
      if (ch === quote) {
        closed = true;
        break;
      } else if (ch === "\\") {
        ch = this.expr.charAt(this.index++);
        switch (ch) {
          case "n":
            str2 += "\n";
            break;
          case "r":
            str2 += "\r";
            break;
          case "t":
            str2 += "	";
            break;
          case "b":
            str2 += "\b";
            break;
          case "f":
            str2 += "\f";
            break;
          case "v":
            str2 += "\v";
            break;
          default:
            str2 += ch;
        }
      } else {
        str2 += ch;
      }
    }
    if (!closed) {
      this.throwError('Unclosed quote after "' + str2 + '"');
    }
    return {
      type: _Jsep.LITERAL,
      value: str2,
      raw: this.expr.substring(startIndex, this.index)
    };
  }
  /**
   * Gobbles only identifiers
   * e.g.: `foo`, `_value`, `$x1`
   * Also, this function checks if that identifier is a literal:
   * (e.g. `true`, `false`, `null`) or `this`
   * @returns {jsep.Identifier}
   */
  gobbleIdentifier() {
    let ch = this.code, start = this.index;
    if (_Jsep.isIdentifierStart(ch)) {
      this.index++;
    } else {
      this.throwError("Unexpected " + this.char);
    }
    while (this.index < this.expr.length) {
      ch = this.code;
      if (_Jsep.isIdentifierPart(ch)) {
        this.index++;
      } else {
        break;
      }
    }
    return {
      type: _Jsep.IDENTIFIER,
      name: this.expr.slice(start, this.index)
    };
  }
  /**
   * Gobbles a list of arguments within the context of a function call
   * or array literal. This function also assumes that the opening character
   * `(` or `[` has already been gobbled, and gobbles expressions and commas
   * until the terminator character `)` or `]` is encountered.
   * e.g. `foo(bar, baz)`, `my_func()`, or `[bar, baz]`
   * @param {number} termination
   * @returns {jsep.Expression[]}
   */
  gobbleArguments(termination) {
    const args = [];
    let closed = false;
    let separator_count = 0;
    while (this.index < this.expr.length) {
      this.gobbleSpaces();
      let ch_i = this.code;
      if (ch_i === termination) {
        closed = true;
        this.index++;
        if (termination === _Jsep.CPAREN_CODE && separator_count && separator_count >= args.length) {
          this.throwError("Unexpected token " + String.fromCharCode(termination));
        }
        break;
      } else if (ch_i === _Jsep.COMMA_CODE) {
        this.index++;
        separator_count++;
        if (separator_count !== args.length) {
          if (termination === _Jsep.CPAREN_CODE) {
            this.throwError("Unexpected token ,");
          } else if (termination === _Jsep.CBRACK_CODE) {
            for (let arg = args.length; arg < separator_count; arg++) {
              args.push(null);
            }
          }
        }
      } else if (args.length !== separator_count && separator_count !== 0) {
        this.throwError("Expected comma");
      } else {
        const node = this.gobbleExpression();
        if (!node || node.type === _Jsep.COMPOUND) {
          this.throwError("Expected comma");
        }
        args.push(node);
      }
    }
    if (!closed) {
      this.throwError("Expected " + String.fromCharCode(termination));
    }
    return args;
  }
  /**
   * Responsible for parsing a group of things within parentheses `()`
   * that have no identifier in front (so not a function call)
   * This function assumes that it needs to gobble the opening parenthesis
   * and then tries to gobble everything within that parenthesis, assuming
   * that the next thing it should see is the close parenthesis. If not,
   * then the expression probably doesn't have a `)`
   * @returns {boolean|jsep.Expression}
   */
  gobbleGroup() {
    this.index++;
    let nodes = this.gobbleExpressions(_Jsep.CPAREN_CODE);
    if (this.code === _Jsep.CPAREN_CODE) {
      this.index++;
      if (nodes.length === 1) {
        return nodes[0];
      } else if (!nodes.length) {
        return false;
      } else {
        return {
          type: _Jsep.SEQUENCE_EXP,
          expressions: nodes
        };
      }
    } else {
      this.throwError("Unclosed (");
    }
  }
  /**
   * Responsible for parsing Array literals `[1, 2, 3]`
   * This function assumes that it needs to gobble the opening bracket
   * and then tries to gobble the expressions as arguments.
   * @returns {jsep.ArrayExpression}
   */
  gobbleArray() {
    this.index++;
    return {
      type: _Jsep.ARRAY_EXP,
      elements: this.gobbleArguments(_Jsep.CBRACK_CODE)
    };
  }
};
var hooks = new Hooks();
Object.assign(Jsep, {
  hooks,
  plugins: new Plugins(Jsep),
  // Node Types
  // ----------
  // This is the full set of types that any JSEP node can be.
  // Store them here to save space when minified
  COMPOUND: "Compound",
  SEQUENCE_EXP: "SequenceExpression",
  IDENTIFIER: "Identifier",
  MEMBER_EXP: "MemberExpression",
  LITERAL: "Literal",
  THIS_EXP: "ThisExpression",
  CALL_EXP: "CallExpression",
  UNARY_EXP: "UnaryExpression",
  BINARY_EXP: "BinaryExpression",
  ARRAY_EXP: "ArrayExpression",
  TAB_CODE: 9,
  LF_CODE: 10,
  CR_CODE: 13,
  SPACE_CODE: 32,
  PERIOD_CODE: 46,
  // '.'
  COMMA_CODE: 44,
  // ','
  SQUOTE_CODE: 39,
  // single quote
  DQUOTE_CODE: 34,
  // double quotes
  OPAREN_CODE: 40,
  // (
  CPAREN_CODE: 41,
  // )
  OBRACK_CODE: 91,
  // [
  CBRACK_CODE: 93,
  // ]
  QUMARK_CODE: 63,
  // ?
  SEMCOL_CODE: 59,
  // ;
  COLON_CODE: 58,
  // :
  // Operations
  // ----------
  // Use a quickly-accessible map to store all of the unary operators
  // Values are set to `1` (it really doesn't matter)
  unary_ops: {
    "-": 1,
    "!": 1,
    "~": 1,
    "+": 1
  },
  // Also use a map for the binary operations but set their values to their
  // binary precedence for quick reference (higher number = higher precedence)
  // see [Order of operations](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_Precedence)
  binary_ops: {
    "||": 1,
    "??": 1,
    "&&": 2,
    "|": 3,
    "^": 4,
    "&": 5,
    "==": 6,
    "!=": 6,
    "===": 6,
    "!==": 6,
    "<": 7,
    ">": 7,
    "<=": 7,
    ">=": 7,
    "<<": 8,
    ">>": 8,
    ">>>": 8,
    "+": 9,
    "-": 9,
    "*": 10,
    "/": 10,
    "%": 10,
    "**": 11
  },
  // sets specific binary_ops as right-associative
  right_associative: /* @__PURE__ */ new Set(["**"]),
  // Additional valid identifier chars, apart from a-z, A-Z and 0-9 (except on the starting char)
  additional_identifier_chars: /* @__PURE__ */ new Set(["$", "_"]),
  // Literals
  // ----------
  // Store the values to return for the various literals we may encounter
  literals: {
    "true": true,
    "false": false,
    "null": null
  },
  // Except for `this`, which is special. This could be changed to something like `'self'` as well
  this_str: "this"
});
Jsep.max_unop_len = Jsep.getMaxKeyLen(Jsep.unary_ops);
Jsep.max_binop_len = Jsep.getMaxKeyLen(Jsep.binary_ops);
var jsep = (expr) => new Jsep(expr).parse();
var stdClassProps = Object.getOwnPropertyNames(class Test {
});
Object.getOwnPropertyNames(Jsep).filter((prop) => !stdClassProps.includes(prop) && jsep[prop] === void 0).forEach((m) => {
  jsep[m] = Jsep[m];
});
jsep.Jsep = Jsep;
var CONDITIONAL_EXP = "ConditionalExpression";
var ternary = {
  name: "ternary",
  init(jsep2) {
    jsep2.hooks.add("after-expression", function gobbleTernary(env) {
      if (env.node && this.code === jsep2.QUMARK_CODE) {
        this.index++;
        const test = env.node;
        const consequent = this.gobbleExpression();
        if (!consequent) {
          this.throwError("Expected expression");
        }
        this.gobbleSpaces();
        if (this.code === jsep2.COLON_CODE) {
          this.index++;
          const alternate = this.gobbleExpression();
          if (!alternate) {
            this.throwError("Expected expression");
          }
          env.node = {
            type: CONDITIONAL_EXP,
            test,
            consequent,
            alternate
          };
          if (test.operator && jsep2.binary_ops[test.operator] <= 0.9) {
            let newTest = test;
            while (newTest.right.operator && jsep2.binary_ops[newTest.right.operator] <= 0.9) {
              newTest = newTest.right;
            }
            env.node.test = newTest.right;
            newTest.right = env.node;
            env.node = test;
          }
        } else {
          this.throwError("Expected :");
        }
      }
    });
  }
};
jsep.plugins.register(ternary);
var FSLASH_CODE = 47;
var BSLASH_CODE = 92;
var index = {
  name: "regex",
  init(jsep2) {
    jsep2.hooks.add("gobble-token", function gobbleRegexLiteral(env) {
      if (this.code === FSLASH_CODE) {
        const patternIndex = ++this.index;
        let inCharSet = false;
        while (this.index < this.expr.length) {
          if (this.code === FSLASH_CODE && !inCharSet) {
            const pattern = this.expr.slice(patternIndex, this.index);
            let flags = "";
            while (++this.index < this.expr.length) {
              const code = this.code;
              if (code >= 97 && code <= 122 || code >= 65 && code <= 90 || code >= 48 && code <= 57) {
                flags += this.char;
              } else {
                break;
              }
            }
            let value;
            try {
              value = new RegExp(pattern, flags);
            } catch (e) {
              this.throwError(e.message);
            }
            env.node = {
              type: jsep2.LITERAL,
              value,
              raw: this.expr.slice(patternIndex - 1, this.index)
            };
            env.node = this.gobbleTokenProperty(env.node);
            return env.node;
          }
          if (this.code === jsep2.OBRACK_CODE) {
            inCharSet = true;
          } else if (inCharSet && this.code === jsep2.CBRACK_CODE) {
            inCharSet = false;
          }
          this.index += this.code === BSLASH_CODE ? 2 : 1;
        }
        this.throwError("Unclosed Regex");
      }
    });
  }
};
var PLUS_CODE = 43;
var MINUS_CODE = 45;
var plugin = {
  name: "assignment",
  assignmentOperators: /* @__PURE__ */ new Set(["=", "*=", "**=", "/=", "%=", "+=", "-=", "<<=", ">>=", ">>>=", "&=", "^=", "|=", "||=", "&&=", "??="]),
  updateOperators: [PLUS_CODE, MINUS_CODE],
  assignmentPrecedence: 0.9,
  init(jsep2) {
    const updateNodeTypes = [jsep2.IDENTIFIER, jsep2.MEMBER_EXP];
    plugin.assignmentOperators.forEach((op) => jsep2.addBinaryOp(op, plugin.assignmentPrecedence, true));
    jsep2.hooks.add("gobble-token", function gobbleUpdatePrefix(env) {
      const code = this.code;
      if (plugin.updateOperators.some((c) => c === code && c === this.expr.charCodeAt(this.index + 1))) {
        this.index += 2;
        env.node = {
          type: "UpdateExpression",
          operator: code === PLUS_CODE ? "++" : "--",
          argument: this.gobbleTokenProperty(this.gobbleIdentifier()),
          prefix: true
        };
        if (!env.node.argument || !updateNodeTypes.includes(env.node.argument.type)) {
          this.throwError(`Unexpected ${env.node.operator}`);
        }
      }
    });
    jsep2.hooks.add("after-token", function gobbleUpdatePostfix(env) {
      if (env.node) {
        const code = this.code;
        if (plugin.updateOperators.some((c) => c === code && c === this.expr.charCodeAt(this.index + 1))) {
          if (!updateNodeTypes.includes(env.node.type)) {
            this.throwError(`Unexpected ${env.node.operator}`);
          }
          this.index += 2;
          env.node = {
            type: "UpdateExpression",
            operator: code === PLUS_CODE ? "++" : "--",
            argument: env.node,
            prefix: false
          };
        }
      }
    });
    jsep2.hooks.add("after-expression", function gobbleAssignment(env) {
      if (env.node) {
        updateBinariesToAssignments(env.node);
      }
    });
    function updateBinariesToAssignments(node) {
      if (plugin.assignmentOperators.has(node.operator)) {
        node.type = "AssignmentExpression";
        updateBinariesToAssignments(node.left);
        updateBinariesToAssignments(node.right);
      } else if (!node.operator) {
        Object.values(node).forEach((val) => {
          if (val && typeof val === "object") {
            updateBinariesToAssignments(val);
          }
        });
      }
    }
  }
};
jsep.plugins.register(index, plugin);
jsep.addUnaryOp("typeof");
jsep.addUnaryOp("void");
jsep.addLiteral("null", null);
jsep.addLiteral("undefined", void 0);
var BLOCKED_PROTO_PROPERTIES = /* @__PURE__ */ new Set(["constructor", "__proto__", "__defineGetter__", "__defineSetter__", "__lookupGetter__", "__lookupSetter__"]);
var SafeEval = {
  /**
   * @param {jsep.Expression} ast
   * @param {Record<string, any>} subs
   */
  evalAst(ast, subs) {
    switch (ast.type) {
      case "BinaryExpression":
      case "LogicalExpression":
        return SafeEval.evalBinaryExpression(ast, subs);
      case "Compound":
        return SafeEval.evalCompound(ast, subs);
      case "ConditionalExpression":
        return SafeEval.evalConditionalExpression(ast, subs);
      case "Identifier":
        return SafeEval.evalIdentifier(ast, subs);
      case "Literal":
        return SafeEval.evalLiteral(ast, subs);
      case "MemberExpression":
        return SafeEval.evalMemberExpression(ast, subs);
      case "UnaryExpression":
        return SafeEval.evalUnaryExpression(ast, subs);
      case "ArrayExpression":
        return SafeEval.evalArrayExpression(ast, subs);
      case "CallExpression":
        return SafeEval.evalCallExpression(ast, subs);
      case "AssignmentExpression":
        return SafeEval.evalAssignmentExpression(ast, subs);
      default:
        throw SyntaxError("Unexpected expression", ast);
    }
  },
  evalBinaryExpression(ast, subs) {
    const result2 = {
      "||": (a, b) => a || b(),
      "&&": (a, b) => a && b(),
      "|": (a, b) => a | b(),
      "^": (a, b) => a ^ b(),
      "&": (a, b) => a & b(),
      // eslint-disable-next-line eqeqeq -- API
      "==": (a, b) => a == b(),
      // eslint-disable-next-line eqeqeq -- API
      "!=": (a, b) => a != b(),
      "===": (a, b) => a === b(),
      "!==": (a, b) => a !== b(),
      "<": (a, b) => a < b(),
      ">": (a, b) => a > b(),
      "<=": (a, b) => a <= b(),
      ">=": (a, b) => a >= b(),
      "<<": (a, b) => a << b(),
      ">>": (a, b) => a >> b(),
      ">>>": (a, b) => a >>> b(),
      "+": (a, b) => a + b(),
      "-": (a, b) => a - b(),
      "*": (a, b) => a * b(),
      "/": (a, b) => a / b(),
      "%": (a, b) => a % b()
    }[ast.operator](SafeEval.evalAst(ast.left, subs), () => SafeEval.evalAst(ast.right, subs));
    return result2;
  },
  evalCompound(ast, subs) {
    let last;
    for (let i = 0; i < ast.body.length; i++) {
      if (ast.body[i].type === "Identifier" && ["var", "let", "const"].includes(ast.body[i].name) && ast.body[i + 1] && ast.body[i + 1].type === "AssignmentExpression") {
        i += 1;
      }
      const expr = ast.body[i];
      last = SafeEval.evalAst(expr, subs);
    }
    return last;
  },
  evalConditionalExpression(ast, subs) {
    if (SafeEval.evalAst(ast.test, subs)) {
      return SafeEval.evalAst(ast.consequent, subs);
    }
    return SafeEval.evalAst(ast.alternate, subs);
  },
  evalIdentifier(ast, subs) {
    if (Object.hasOwn(subs, ast.name)) {
      return subs[ast.name];
    }
    throw ReferenceError(`${ast.name} is not defined`);
  },
  evalLiteral(ast) {
    return ast.value;
  },
  evalMemberExpression(ast, subs) {
    const prop = String(
      // NOTE: `String(value)` throws error when
      // value has overwritten the toString method to return non-string
      // i.e. `value = {toString: () => []}`
      ast.computed ? SafeEval.evalAst(ast.property) : ast.property.name
      // `object.property` property is Identifier
    );
    const obj2 = SafeEval.evalAst(ast.object, subs);
    if (obj2 === void 0 || obj2 === null) {
      throw TypeError(`Cannot read properties of ${obj2} (reading '${prop}')`);
    }
    if (!Object.hasOwn(obj2, prop) && BLOCKED_PROTO_PROPERTIES.has(prop)) {
      throw TypeError(`Cannot read properties of ${obj2} (reading '${prop}')`);
    }
    const result2 = obj2[prop];
    if (typeof result2 === "function") {
      return result2.bind(obj2);
    }
    return result2;
  },
  evalUnaryExpression(ast, subs) {
    const result2 = {
      "-": (a) => -SafeEval.evalAst(a, subs),
      "!": (a) => !SafeEval.evalAst(a, subs),
      "~": (a) => ~SafeEval.evalAst(a, subs),
      // eslint-disable-next-line no-implicit-coercion -- API
      "+": (a) => +SafeEval.evalAst(a, subs),
      typeof: (a) => typeof SafeEval.evalAst(a, subs),
      // eslint-disable-next-line no-void, sonarjs/void-use -- feature
      void: (a) => void SafeEval.evalAst(a, subs)
    }[ast.operator](ast.argument);
    return result2;
  },
  evalArrayExpression(ast, subs) {
    return ast.elements.map((el) => SafeEval.evalAst(el, subs));
  },
  evalCallExpression(ast, subs) {
    const args = ast.arguments.map((arg) => SafeEval.evalAst(arg, subs));
    const func = SafeEval.evalAst(ast.callee, subs);
    if (func === Function) {
      throw new Error("Function constructor is disabled");
    }
    return func(...args);
  },
  evalAssignmentExpression(ast, subs) {
    if (ast.left.type !== "Identifier") {
      throw SyntaxError("Invalid left-hand side in assignment");
    }
    const id = ast.left.name;
    const value = SafeEval.evalAst(ast.right, subs);
    subs[id] = value;
    return subs[id];
  }
};
var SafeScript = class {
  /**
   * @param {string} expr Expression to evaluate
   */
  constructor(expr) {
    this.code = expr;
    this.ast = jsep(this.code);
  }
  /**
   * @param {object} context Object whose items will be added
   *   to evaluation
   * @returns {EvaluatedResult} Result of evaluated code
   */
  runInNewContext(context) {
    const keyMap = Object.assign(/* @__PURE__ */ Object.create(null), context);
    return SafeEval.evalAst(this.ast, keyMap);
  }
};
function push(arr2, item) {
  arr2 = arr2.slice();
  arr2.push(item);
  return arr2;
}
function unshift(item, arr2) {
  arr2 = arr2.slice();
  arr2.unshift(item);
  return arr2;
}
var NewError = class extends Error {
  /**
   * @param {AnyResult} value The evaluated scalar value
   */
  constructor(value) {
    super('JSONPath should not be called with "new" (it prevents return of (unwrapped) scalar values)');
    this.avoidNew = true;
    this.value = value;
    this.name = "NewError";
  }
};
function JSONPath(opts, expr, obj2, callback, otherTypeCallback) {
  if (!(this instanceof JSONPath)) {
    try {
      return new JSONPath(opts, expr, obj2, callback, otherTypeCallback);
    } catch (e) {
      if (!e.avoidNew) {
        throw e;
      }
      return e.value;
    }
  }
  if (typeof opts === "string") {
    otherTypeCallback = callback;
    callback = obj2;
    obj2 = expr;
    expr = opts;
    opts = null;
  }
  const optObj = opts && typeof opts === "object";
  opts = opts || {};
  this.json = opts.json || obj2;
  this.path = opts.path || expr;
  this.resultType = opts.resultType || "value";
  this.flatten = opts.flatten || false;
  this.wrap = Object.hasOwn(opts, "wrap") ? opts.wrap : true;
  this.sandbox = opts.sandbox || {};
  this.eval = opts.eval === void 0 ? "safe" : opts.eval;
  this.ignoreEvalErrors = typeof opts.ignoreEvalErrors === "undefined" ? false : opts.ignoreEvalErrors;
  this.parent = opts.parent || null;
  this.parentProperty = opts.parentProperty || null;
  this.callback = opts.callback || callback || null;
  this.otherTypeCallback = opts.otherTypeCallback || otherTypeCallback || function() {
    throw new TypeError("You must supply an otherTypeCallback callback option with the @other() operator.");
  };
  if (opts.autostart !== false) {
    const args = {
      path: optObj ? opts.path : expr
    };
    if (!optObj) {
      args.json = obj2;
    } else if ("json" in opts) {
      args.json = opts.json;
    }
    const ret = this.evaluate(args);
    if (!ret || typeof ret !== "object") {
      throw new NewError(ret);
    }
    return ret;
  }
}
JSONPath.prototype.evaluate = function(expr, json, callback, otherTypeCallback) {
  let currParent = this.parent, currParentProperty = this.parentProperty;
  let {
    flatten,
    wrap
  } = this;
  this.currResultType = this.resultType;
  this.currEval = this.eval;
  this.currSandbox = this.sandbox;
  callback = callback || this.callback;
  this.currOtherTypeCallback = otherTypeCallback || this.otherTypeCallback;
  json = json || this.json;
  expr = expr || this.path;
  if (expr && typeof expr === "object" && !Array.isArray(expr)) {
    if (!expr.path && expr.path !== "") {
      throw new TypeError('You must supply a "path" property when providing an object argument to JSONPath.evaluate().');
    }
    if (!Object.hasOwn(expr, "json")) {
      throw new TypeError('You must supply a "json" property when providing an object argument to JSONPath.evaluate().');
    }
    ({
      json
    } = expr);
    flatten = Object.hasOwn(expr, "flatten") ? expr.flatten : flatten;
    this.currResultType = Object.hasOwn(expr, "resultType") ? expr.resultType : this.currResultType;
    this.currSandbox = Object.hasOwn(expr, "sandbox") ? expr.sandbox : this.currSandbox;
    wrap = Object.hasOwn(expr, "wrap") ? expr.wrap : wrap;
    this.currEval = Object.hasOwn(expr, "eval") ? expr.eval : this.currEval;
    callback = Object.hasOwn(expr, "callback") ? expr.callback : callback;
    this.currOtherTypeCallback = Object.hasOwn(expr, "otherTypeCallback") ? expr.otherTypeCallback : this.currOtherTypeCallback;
    currParent = Object.hasOwn(expr, "parent") ? expr.parent : currParent;
    currParentProperty = Object.hasOwn(expr, "parentProperty") ? expr.parentProperty : currParentProperty;
    expr = expr.path;
  }
  currParent = currParent || null;
  currParentProperty = currParentProperty || null;
  if (Array.isArray(expr)) {
    expr = JSONPath.toPathString(expr);
  }
  if (!expr && expr !== "" || !json) {
    return void 0;
  }
  const exprList = JSONPath.toPathArray(expr);
  if (exprList[0] === "$" && exprList.length > 1) {
    exprList.shift();
  }
  this._hasParentSelector = null;
  const result2 = this._trace(exprList, json, ["$"], currParent, currParentProperty, callback).filter(function(ea) {
    return ea && !ea.isParentSelector;
  });
  if (!result2.length) {
    return wrap ? [] : void 0;
  }
  if (!wrap && result2.length === 1 && !result2[0].hasArrExpr) {
    return this._getPreferredOutput(result2[0]);
  }
  return result2.reduce((rslt, ea) => {
    const valOrPath = this._getPreferredOutput(ea);
    if (flatten && Array.isArray(valOrPath)) {
      rslt = rslt.concat(valOrPath);
    } else {
      rslt.push(valOrPath);
    }
    return rslt;
  }, []);
};
JSONPath.prototype._getPreferredOutput = function(ea) {
  const resultType = this.currResultType;
  switch (resultType) {
    case "all": {
      const path = Array.isArray(ea.path) ? ea.path : JSONPath.toPathArray(ea.path);
      ea.pointer = JSONPath.toPointer(path);
      ea.path = typeof ea.path === "string" ? ea.path : JSONPath.toPathString(ea.path);
      return ea;
    }
    case "value":
    case "parent":
    case "parentProperty":
      return ea[resultType];
    case "path":
      return JSONPath.toPathString(ea[resultType]);
    case "pointer":
      return JSONPath.toPointer(ea.path);
    default:
      throw new TypeError("Unknown result type");
  }
};
JSONPath.prototype._handleCallback = function(fullRetObj, callback, type) {
  if (callback) {
    const preferredOutput = this._getPreferredOutput(fullRetObj);
    fullRetObj.path = typeof fullRetObj.path === "string" ? fullRetObj.path : JSONPath.toPathString(fullRetObj.path);
    callback(preferredOutput, type, fullRetObj);
  }
};
JSONPath.prototype._trace = function(expr, val, path, parent, parentPropName, callback, hasArrExpr, literalPriority) {
  let retObj;
  if (!expr.length) {
    retObj = {
      path,
      value: val,
      parent,
      parentProperty: parentPropName,
      hasArrExpr
    };
    this._handleCallback(retObj, callback, "value");
    return retObj;
  }
  const loc = expr[0], x = expr.slice(1);
  const ret = [];
  function addRet(elems) {
    if (Array.isArray(elems)) {
      elems.forEach((t) => {
        ret.push(t);
      });
    } else {
      ret.push(elems);
    }
  }
  if ((typeof loc !== "string" || literalPriority) && val && Object.hasOwn(val, loc)) {
    addRet(this._trace(x, val[loc], push(path, loc), val, loc, callback, hasArrExpr));
  } else if (loc === "*") {
    this._walk(val, (m) => {
      addRet(this._trace(x, val[m], push(path, m), val, m, callback, true, true));
    });
  } else if (loc === "..") {
    addRet(this._trace(x, val, path, parent, parentPropName, callback, hasArrExpr));
    this._walk(val, (m) => {
      if (typeof val[m] === "object") {
        addRet(this._trace(expr.slice(), val[m], push(path, m), val, m, callback, true));
      }
    });
  } else if (loc === "^") {
    this._hasParentSelector = true;
    return {
      path: path.slice(0, -1),
      expr: x,
      isParentSelector: true
    };
  } else if (loc === "~") {
    retObj = {
      path: push(path, loc),
      value: parentPropName,
      parent,
      parentProperty: null
    };
    this._handleCallback(retObj, callback, "property");
    return retObj;
  } else if (loc === "$") {
    addRet(this._trace(x, val, path, null, null, callback, hasArrExpr));
  } else if (/^(-?\d*):(-?\d*):?(\d*)$/u.test(loc)) {
    addRet(this._slice(loc, x, val, path, parent, parentPropName, callback));
  } else if (loc.indexOf("?(") === 0) {
    if (this.currEval === false) {
      throw new Error("Eval [?(expr)] prevented in JSONPath expression.");
    }
    const safeLoc = loc.replace(/^\?\((.*?)\)$/u, "$1");
    const nested = /@.?([^?]*)[['](\??\(.*?\))(?!.\)\])[\]']/gu.exec(safeLoc);
    if (nested) {
      this._walk(val, (m) => {
        const npath = [nested[2]];
        const nvalue = nested[1] ? val[m][nested[1]] : val[m];
        const filterResults = this._trace(npath, nvalue, path, parent, parentPropName, callback, true);
        if (filterResults.length > 0) {
          addRet(this._trace(x, val[m], push(path, m), val, m, callback, true));
        }
      });
    } else {
      this._walk(val, (m) => {
        if (this._eval(safeLoc, val[m], m, path, parent, parentPropName)) {
          addRet(this._trace(x, val[m], push(path, m), val, m, callback, true));
        }
      });
    }
  } else if (loc[0] === "(") {
    if (this.currEval === false) {
      throw new Error("Eval [(expr)] prevented in JSONPath expression.");
    }
    addRet(this._trace(unshift(this._eval(loc, val, path.at(-1), path.slice(0, -1), parent, parentPropName), x), val, path, parent, parentPropName, callback, hasArrExpr));
  } else if (loc[0] === "@") {
    let addType = false;
    const valueType = loc.slice(1, -2);
    switch (valueType) {
      case "scalar":
        if (!val || !["object", "function"].includes(typeof val)) {
          addType = true;
        }
        break;
      case "boolean":
      case "string":
      case "undefined":
      case "function":
        if (typeof val === valueType) {
          addType = true;
        }
        break;
      case "integer":
        if (Number.isFinite(val) && !(val % 1)) {
          addType = true;
        }
        break;
      case "number":
        if (Number.isFinite(val)) {
          addType = true;
        }
        break;
      case "nonFinite":
        if (typeof val === "number" && !Number.isFinite(val)) {
          addType = true;
        }
        break;
      case "object":
        if (val && typeof val === valueType) {
          addType = true;
        }
        break;
      case "array":
        if (Array.isArray(val)) {
          addType = true;
        }
        break;
      case "other":
        addType = this.currOtherTypeCallback(val, path, parent, parentPropName);
        break;
      case "null":
        if (val === null) {
          addType = true;
        }
        break;
      /* c8 ignore next 2 */
      default:
        throw new TypeError("Unknown value type " + valueType);
    }
    if (addType) {
      retObj = {
        path,
        value: val,
        parent,
        parentProperty: parentPropName
      };
      this._handleCallback(retObj, callback, "value");
      return retObj;
    }
  } else if (loc[0] === "`" && val && Object.hasOwn(val, loc.slice(1))) {
    const locProp = loc.slice(1);
    addRet(this._trace(x, val[locProp], push(path, locProp), val, locProp, callback, hasArrExpr, true));
  } else if (loc.includes(",")) {
    const parts = loc.split(",");
    for (const part of parts) {
      addRet(this._trace(unshift(part, x), val, path, parent, parentPropName, callback, true));
    }
  } else if (!literalPriority && val && Object.hasOwn(val, loc)) {
    addRet(this._trace(x, val[loc], push(path, loc), val, loc, callback, hasArrExpr, true));
  }
  if (this._hasParentSelector) {
    for (let t = 0; t < ret.length; t++) {
      const rett = ret[t];
      if (rett && rett.isParentSelector) {
        const tmp = this._trace(rett.expr, val, rett.path, parent, parentPropName, callback, hasArrExpr);
        if (Array.isArray(tmp)) {
          ret[t] = tmp[0];
          const tl = tmp.length;
          for (let tt = 1; tt < tl; tt++) {
            t++;
            ret.splice(t, 0, tmp[tt]);
          }
        } else {
          ret[t] = tmp;
        }
      }
    }
  }
  return ret;
};
JSONPath.prototype._walk = function(val, f) {
  if (Array.isArray(val)) {
    const n = val.length;
    for (let i = 0; i < n; i++) {
      f(i);
    }
  } else if (val && typeof val === "object") {
    Object.keys(val).forEach((m) => {
      f(m);
    });
  }
};
JSONPath.prototype._slice = function(loc, expr, val, path, parent, parentPropName, callback) {
  if (!Array.isArray(val)) {
    return void 0;
  }
  const len = val.length, parts = loc.split(":"), step = parts[2] && Number.parseInt(parts[2]) || 1;
  let start = parts[0] && Number.parseInt(parts[0]) || 0, end = parts[1] && Number.parseInt(parts[1]) || len;
  start = start < 0 ? Math.max(0, start + len) : Math.min(len, start);
  end = end < 0 ? Math.max(0, end + len) : Math.min(len, end);
  const ret = [];
  for (let i = start; i < end; i += step) {
    const tmp = this._trace(unshift(i, expr), val, path, parent, parentPropName, callback, true);
    tmp.forEach((t) => {
      ret.push(t);
    });
  }
  return ret;
};
JSONPath.prototype._eval = function(code, _v, _vname, path, parent, parentPropName) {
  this.currSandbox._$_parentProperty = parentPropName;
  this.currSandbox._$_parent = parent;
  this.currSandbox._$_property = _vname;
  this.currSandbox._$_root = this.json;
  this.currSandbox._$_v = _v;
  const containsPath = code.includes("@path");
  if (containsPath) {
    this.currSandbox._$_path = JSONPath.toPathString(path.concat([_vname]));
  }
  const scriptCacheKey = this.currEval + "Script:" + code;
  if (!JSONPath.cache[scriptCacheKey]) {
    let script = code.replaceAll("@parentProperty", "_$_parentProperty").replaceAll("@parent", "_$_parent").replaceAll("@property", "_$_property").replaceAll("@root", "_$_root").replaceAll(/@([.\s)[])/gu, "_$_v$1");
    if (containsPath) {
      script = script.replaceAll("@path", "_$_path");
    }
    if (this.currEval === "safe" || this.currEval === true || this.currEval === void 0) {
      JSONPath.cache[scriptCacheKey] = new this.safeVm.Script(script);
    } else if (this.currEval === "native") {
      JSONPath.cache[scriptCacheKey] = new this.vm.Script(script);
    } else if (typeof this.currEval === "function" && this.currEval.prototype && Object.hasOwn(this.currEval.prototype, "runInNewContext")) {
      const CurrEval = this.currEval;
      JSONPath.cache[scriptCacheKey] = new CurrEval(script);
    } else if (typeof this.currEval === "function") {
      JSONPath.cache[scriptCacheKey] = {
        runInNewContext: (context) => this.currEval(script, context)
      };
    } else {
      throw new TypeError(`Unknown "eval" property "${this.currEval}"`);
    }
  }
  try {
    return JSONPath.cache[scriptCacheKey].runInNewContext(this.currSandbox);
  } catch (e) {
    if (this.ignoreEvalErrors) {
      return false;
    }
    throw new Error("jsonPath: " + e.message + ": " + code);
  }
};
JSONPath.cache = {};
JSONPath.toPathString = function(pathArr) {
  const x = pathArr, n = x.length;
  let p = "$";
  for (let i = 1; i < n; i++) {
    if (!/^(~|\^|@.*?\(\))$/u.test(x[i])) {
      p += /^[0-9*]+$/u.test(x[i]) ? "[" + x[i] + "]" : "['" + x[i] + "']";
    }
  }
  return p;
};
JSONPath.toPointer = function(pointer) {
  const x = pointer, n = x.length;
  let p = "";
  for (let i = 1; i < n; i++) {
    if (!/^(~|\^|@.*?\(\))$/u.test(x[i])) {
      p += "/" + x[i].toString().replaceAll("~", "~0").replaceAll("/", "~1");
    }
  }
  return p;
};
JSONPath.toPathArray = function(expr) {
  const {
    cache
  } = JSONPath;
  if (cache[expr]) {
    return cache[expr].concat();
  }
  const subx = [];
  const normalized = expr.replaceAll(/@(?:null|boolean|number|string|integer|undefined|nonFinite|scalar|array|object|function|other)\(\)/gu, ";$&;").replaceAll(/[['](\??\(.*?\))[\]'](?!.\])/gu, function($0, $1) {
    return "[#" + (subx.push($1) - 1) + "]";
  }).replaceAll(/\[['"]([^'\]]*)['"]\]/gu, function($0, prop) {
    return "['" + prop.replaceAll(".", "%@%").replaceAll("~", "%%@@%%") + "']";
  }).replaceAll("~", ";~;").replaceAll(/['"]?\.['"]?(?![^[]*\])|\[['"]?/gu, ";").replaceAll("%@%", ".").replaceAll("%%@@%%", "~").replaceAll(/(?:;)?(\^+)(?:;)?/gu, function($0, ups) {
    return ";" + ups.split("").join(";") + ";";
  }).replaceAll(/;;;|;;/gu, ";..;").replaceAll(/;$|'?\]|'$/gu, "");
  const exprList = normalized.split(";").map(function(exp) {
    const match = exp.match(/#(\d+)/u);
    return !match || !match[1] ? exp : subx[match[1]];
  });
  cache[expr] = exprList;
  return cache[expr].concat();
};
JSONPath.prototype.safeVm = {
  Script: SafeScript
};
JSONPath.prototype.vm = vm;

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/segments/evaluators.js
function isContextInSegment(context, segment) {
  if (segment.rules.length === 0)
    return false;
  return segment.rules.every((rule) => traitsMatchSegmentRule(rule, segment.key, context));
}
function traitsMatchSegmentCondition(condition, segmentKey, context) {
  if (condition.operator === PERCENTAGE_SPLIT) {
    let splitKey;
    if (!condition.property) {
      splitKey = context?.identity?.key;
    } else {
      splitKey = getContextValue(condition.property, context);
    }
    if (!splitKey) {
      return false;
    }
    const hashedPercentage = getHashedPercentageForObjIds([segmentKey, splitKey]);
    return hashedPercentage <= parseFloat(String(condition.value));
  }
  if (!condition.property) {
    return false;
  }
  const traitValue = getTraitValue(condition.property, context);
  if (condition.operator === IS_SET) {
    return traitValue !== void 0 && traitValue !== null;
  }
  if (condition.operator === IS_NOT_SET) {
    return traitValue === void 0 || traitValue === null;
  }
  if (traitValue !== void 0 && traitValue !== null) {
    const segmentCondition = new SegmentConditionModel(condition.operator, condition.value, condition.property);
    return segmentCondition.matchesTraitValue(traitValue);
  }
  return false;
}
function traitsMatchSegmentRule(rule, segmentKey, context) {
  const matchesConditions = evaluateConditions(rule, segmentKey, context);
  const matchesSubRules = evaluateSubRules(rule, segmentKey, context);
  return matchesConditions && matchesSubRules;
}
function evaluateConditions(rule, segmentKey, context) {
  if (!rule.conditions || rule.conditions.length === 0)
    return true;
  const conditionResults = rule.conditions.map((condition) => traitsMatchSegmentCondition(condition, segmentKey, context));
  return evaluateRuleConditions(rule.type, conditionResults);
}
function evaluateSubRules(rule, segmentKey, context) {
  if (!rule.rules || rule.rules.length === 0)
    return true;
  const subRuleResults = rule.rules.map((subRule) => traitsMatchSegmentRule(subRule, segmentKey, context));
  return evaluateRuleConditions(rule.type, subRuleResults);
}
function evaluateRuleConditions(ruleType, conditionResults) {
  switch (ruleType) {
    case "ALL":
      return conditionResults.length === 0 || conditionResults.every((result2) => result2);
    case "ANY":
      return conditionResults.length > 0 && conditionResults.some((result2) => result2);
    case "NONE":
      return conditionResults.length === 0 || conditionResults.every((result2) => !result2);
    default:
      return false;
  }
}
var TRAITS_DOT_PATTERN = /^\$\.identity\.traits\.(.+)$/;
var TRAITS_BRACKET_PATTERN = /^\$\.identity\.traits\['(.+)'\]$/;
function extractTraitNameFromPath(property) {
  return TRAITS_DOT_PATTERN.exec(property)?.[1] ?? TRAITS_BRACKET_PATTERN.exec(property)?.[1];
}
function getTraitValue(property, context) {
  if (property.startsWith("$.")) {
    const traitName = extractTraitNameFromPath(property);
    if (traitName !== void 0) {
      return context?.identity?.traits?.[traitName];
    }
    const contextValue = getContextValue(property, context);
    if (contextValue !== void 0 && isPrimitive(contextValue)) {
      return contextValue;
    }
  }
  const traits = context?.identity?.traits || {};
  return traits[property];
}
function isPrimitive(value) {
  if (value === null || value === void 0) {
    return true;
  }
  return typeof value !== "object";
}
function getContextValue(jsonPath, context) {
  if (!context || !jsonPath?.startsWith("$."))
    return void 0;
  try {
    const results = JSONPath({ path: jsonPath, json: context });
    return results.length > 0 ? results[0] : void 0;
  } catch (error) {
    return void 0;
  }
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/features/types.js
var TARGETING_REASONS;
(function(TARGETING_REASONS2) {
  TARGETING_REASONS2["DEFAULT"] = "DEFAULT";
  TARGETING_REASONS2["STATIC"] = "STATIC";
  TARGETING_REASONS2["TARGETING_MATCH"] = "TARGETING_MATCH";
  TARGETING_REASONS2["SPLIT"] = "SPLIT";
})(TARGETING_REASONS || (TARGETING_REASONS = {}));

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/index.js
function getEvaluationResult(context) {
  const dependencies = new FlagDependencies(getEnrichedContext(context));
  const { segments, segmentOverrides } = evaluateSegments(dependencies.context, dependencies);
  const flags = evaluateFeatures(dependencies.context, segmentOverrides);
  if (dependencies.used) {
    Object.assign(flags, dependencies.resolved);
    for (const featureName of dependencies.cyclic) {
      if (flags[featureName])
        flags[featureName].reason = CIRCULAR_DEPENDENCY_REASON;
    }
  }
  return { flags, segments };
}
function getEnrichedContext(context) {
  const identityKey = getIdentityKey(context);
  if (!identityKey)
    return context;
  return {
    ...context,
    ...context.identity && {
      identity: {
        identifier: context.identity.identifier,
        key: identityKey,
        traits: context.identity.traits || {}
      }
    }
  };
}
var CIRCULAR_DEPENDENCY_REASON = "ERROR; code=CIRCULAR_DEPENDENCY";
var FlagDependencies = class {
  context;
  resolved = {};
  cyclic = /* @__PURE__ */ new Set();
  used = false;
  cycleHits = 0;
  segments;
  resolving = [];
  segmentMatches = /* @__PURE__ */ new Map();
  segmentKeysByFeatureNameCache;
  constructor(context) {
    const resolveOnRead = (featureName) => {
      if (typeof featureName === "string" && !Object.hasOwn(this.resolved, featureName)) {
        this.used = true;
        this.resolveFeature(featureName);
      }
    };
    const flags = new Proxy(this.resolved, {
      get: (target, featureName) => {
        resolveOnRead(featureName);
        return Reflect.get(target, featureName);
      },
      has: (target, featureName) => {
        resolveOnRead(featureName);
        return Reflect.has(target, featureName);
      },
      getOwnPropertyDescriptor: (target, featureName) => {
        resolveOnRead(featureName);
        return Reflect.getOwnPropertyDescriptor(target, featureName);
      }
    });
    this.context = { ...context, flags };
    this.segments = context.segments || {};
  }
  get segmentKeysByFeatureName() {
    if (!this.segmentKeysByFeatureNameCache) {
      this.segmentKeysByFeatureNameCache = /* @__PURE__ */ new Map();
      for (const [segmentKey, segment] of Object.entries(this.segments)) {
        for (const override of segment.overrides || []) {
          const segmentKeys = this.segmentKeysByFeatureNameCache.get(override.name) || [];
          this.segmentKeysByFeatureNameCache.set(override.name, [
            ...segmentKeys,
            segmentKey
          ]);
        }
      }
    }
    return this.segmentKeysByFeatureNameCache;
  }
  resolveFeature(featureName) {
    const cycleStart = this.resolving.indexOf(featureName);
    if (cycleStart !== -1) {
      this.resolving.slice(cycleStart).forEach((name) => this.cyclic.add(name));
      this.cycleHits++;
      return;
    }
    const features = this.context.features || {};
    if (!Object.hasOwn(features, featureName))
      return;
    const feature = features[featureName];
    this.resolving.push(featureName);
    let segmentOverride;
    try {
      segmentOverride = this.getSegmentOverride(featureName);
    } finally {
      this.resolving.pop();
    }
    if (this.cyclic.has(featureName))
      return;
    this.resolved[featureName] = getFlagResult(this.context, feature, this.segmentKeysByFeatureName.has(featureName), segmentOverride);
  }
  getSegmentOverride(featureName) {
    let segmentOverride;
    for (const segmentKey of this.segmentKeysByFeatureName.get(featureName) || []) {
      if (!this.matchesSegment(segmentKey))
        continue;
      const segment = this.segments[segmentKey];
      for (const override of segment.overrides || []) {
        if (override.name === featureName && (!segmentOverride || isHigherPriority(override.priority, segmentOverride.feature.priority))) {
          segmentOverride = { feature: override, segmentName: segment.name };
        }
      }
    }
    return segmentOverride;
  }
  matchesSegment(segmentKey) {
    const memoised = this.segmentMatches.get(segmentKey);
    if (memoised !== void 0)
      return memoised;
    const cycleHits = this.cycleHits;
    const matches = isContextInSegment(this.context, this.segments[segmentKey]);
    if (this.cycleHits !== cycleHits)
      return false;
    this.segmentMatches.set(segmentKey, matches);
    return matches;
  }
};
function evaluateSegments(context, dependencies) {
  const matchedSegments = [];
  let cycleHits = dependencies?.cycleHits;
  for (const segment of Object.values(context.segments || {})) {
    const matches = isContextInSegment(context, segment);
    if (dependencies && dependencies.cycleHits !== cycleHits) {
      cycleHits = dependencies.cycleHits;
      continue;
    }
    if (matches)
      matchedSegments.push(segment);
  }
  const segments = matchedSegments.map((segment) => ({
    name: segment.name,
    ...segment.metadata ? {
      metadata: {
        ...segment.metadata
      }
    } : {}
  }));
  const segmentOverrides = processSegmentOverrides(matchedSegments);
  return { segments, segmentOverrides };
}
function processSegmentOverrides(identitySegments) {
  const segmentOverrides = {};
  for (const segment of identitySegments) {
    if (!segment.overrides)
      continue;
    const overridesList = Array.isArray(segment.overrides) ? segment.overrides : [];
    for (const override of overridesList) {
      if (shouldApplyOverride(override, segmentOverrides)) {
        segmentOverrides[override.name] = {
          feature: override,
          segmentName: segment.name
        };
      }
    }
  }
  return segmentOverrides;
}
function evaluateFeatures(context, segmentOverrides) {
  const flags = {};
  const featureNamesWithSegmentOverrides = new Set(Object.values(context.segments || {}).flatMap((segment) => (segment.overrides || []).map((override) => override.name)));
  for (const feature of Object.values(context.features || {})) {
    flags[feature.name] = getFlagResult(context, feature, featureNamesWithSegmentOverrides.has(feature.name), segmentOverrides[feature.name]);
  }
  return flags;
}
function getFlagResult(context, feature, hasSegmentOverrides, segmentOverride) {
  const finalFeature = segmentOverride ? segmentOverride.feature : feature;
  const { value: evaluatedValue, reason: evaluatedReason, variant } = evaluateFeatureValue(finalFeature, getIdentityKey(context));
  return {
    name: finalFeature.name,
    enabled: finalFeature.enabled,
    value: evaluatedValue,
    variant,
    ...finalFeature.metadata ? { metadata: finalFeature.metadata } : {},
    reason: evaluatedReason ?? getTargetingMatchReason({
      type: "SEGMENT",
      override: segmentOverride,
      hasSegmentOverrides
    })
  };
}
function evaluateFeatureValue(feature, identityKey) {
  if (!!feature.variants && feature.variants.length > 0 && !!identityKey) {
    return getMultivariateFeatureValue(feature, identityKey);
  }
  return { value: feature.value, reason: void 0, variant: null };
}
function getMultivariateFeatureValue(feature, identityKey) {
  const percentageValue = getHashedPercentageForObjIds([feature.key, identityKey]);
  const sortedVariants = [...feature?.variants || []].sort((a, b) => {
    const aPriority = a.priority ?? Infinity;
    const bPriority = b.priority ?? Infinity;
    if (aPriority < bPriority)
      return -1;
    if (aPriority > bPriority)
      return 1;
    return 0;
  });
  let startPercentage = 0;
  for (const variant of sortedVariants) {
    const limit = startPercentage + variant.weight;
    if (startPercentage <= percentageValue && percentageValue < limit) {
      return {
        value: variant.value,
        reason: getTargetingMatchReason({ type: "SPLIT", weight: variant.weight }),
        variant: variant.key ?? null
      };
    }
    startPercentage = limit;
  }
  return { value: feature.value, reason: void 0, variant: CONTROL_VARIANT };
}
function shouldApplyOverride(override, existingOverrides) {
  const currentOverride = existingOverrides[override.name];
  return !currentOverride || isHigherPriority(override.priority, currentOverride.feature.priority);
}
function isHigherPriority(priorityA, priorityB) {
  return (priorityA ?? Infinity) < (priorityB ?? Infinity);
}
var getTargetingMatchReason = (matchObject) => {
  const { type } = matchObject;
  if (type === "SEGMENT") {
    if (matchObject.override) {
      return `${TARGETING_REASONS.TARGETING_MATCH}; segment=${matchObject.override.segmentName}`;
    }
    return matchObject.hasSegmentOverrides ? TARGETING_REASONS.DEFAULT : TARGETING_REASONS.STATIC;
  }
  if (type === "SPLIT") {
    return `${TARGETING_REASONS.SPLIT}; weight=${matchObject.weight}`;
  }
  return TARGETING_REASONS.DEFAULT;
};
var getIdentityKey = (context) => {
  if (!context.identity)
    return void 0;
  return context.identity.key || `${context.environment.key}_${context.identity?.identifier}`;
};

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/index.js
var import_pino3 = __toESM(require_pino(), 1);

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/flagsmith-engine/evaluation/evaluationContext/mappers.js
import { createHash as createHash3 } from "node:crypto";
function getEvaluationContext(environment, identity, overrideTraits, isEnvironmentEvaluation = false) {
  const environmentContext = mapEnvironmentModelToEvaluationContext(environment, isEnvironmentEvaluation);
  if (isEnvironmentEvaluation) {
    return environmentContext;
  }
  const identityContext = identity ? mapIdentityModelToIdentityContext(identity, overrideTraits) : void 0;
  const context = {
    ...environmentContext,
    ...identityContext && { identity: identityContext }
  };
  return context;
}
var IDENTITY_FREE_PROPERTY_PREFIXES = [
  "$.environment.",
  "$.environment[",
  "$.flags.",
  "$.flags["
];
function isIdentityFree(rules) {
  return rules.every((rule) => rule.conditions.every((condition) => IDENTITY_FREE_PROPERTY_PREFIXES.some((prefix) => condition.property?.startsWith(prefix))) && isIdentityFree(rule.rules));
}
function mapEnvironmentModelToEvaluationContext(environment, isEnvironmentEvaluation) {
  const environmentContext = {
    key: environment.apiKey,
    name: environment.name
  };
  const features = {};
  for (const fs of environment.featureStates) {
    features[fs.feature.name] = {
      key: fs.djangoID?.toString() || fs.featurestateUUID,
      name: fs.feature.name,
      enabled: fs.enabled,
      value: fs.getValue(),
      variants: mapFeatureStateVariants(fs),
      priority: fs.featureSegment?.priority,
      metadata: mapFeatureStateMetadata(fs, isEnvironmentEvaluation)
    };
  }
  const segmentOverrides = {};
  for (const segment of environment.project.segments) {
    if (isEnvironmentEvaluation && !isIdentityFree(segment.rules))
      continue;
    segmentOverrides[segment.id.toString()] = {
      key: segment.id.toString(),
      name: segment.name,
      rules: segment.rules.map((rule) => mapSegmentRuleModelToRule(rule)),
      overrides: segment.featureStates.length > 0 ? segment.featureStates.map((fs) => ({
        key: fs.djangoID?.toString() || fs.featurestateUUID,
        name: fs.feature.name,
        enabled: fs.enabled,
        value: fs.getValue(),
        variants: mapFeatureStateVariants(fs),
        priority: fs.featureSegment?.priority,
        metadata: mapFeatureStateMetadata(fs, isEnvironmentEvaluation)
      })) : [],
      metadata: {
        source: SegmentSource.API,
        id: segment.id
      }
    };
  }
  let identityOverrideSegments = {};
  if (!isEnvironmentEvaluation && environment.identityOverrides && environment.identityOverrides.length > 0) {
    identityOverrideSegments = mapIdentityOverridesToSegments(environment.identityOverrides);
  }
  return {
    environment: environmentContext,
    features,
    segments: {
      ...segmentOverrides,
      ...identityOverrideSegments
    }
  };
}
function mapIdentityModelToIdentityContext(identity, overrideTraits) {
  const traits = overrideTraits || identity.identityTraits;
  const traitsContext = {};
  for (const trait of traits) {
    traitsContext[trait.traitKey] = trait.traitValue;
  }
  const identityContext = {
    identifier: identity.identifier,
    traits: traitsContext
  };
  return identityContext;
}
function mapFeatureStateMetadata(fs, isEnvironmentEvaluation) {
  return {
    id: fs.feature.id,
    ...!isEnvironmentEvaluation && fs.experiment && { experiment: fs.experiment }
  };
}
function mapFeatureStateVariants(fs) {
  return fs.multivariateFeatureStateValues?.length > 0 ? fs.multivariateFeatureStateValues.map((mv) => ({
    value: mv.multivariateFeatureOption.value,
    weight: mv.percentageAllocation,
    priority: mv.id ?? uuidToBigInt(mv.mvFsValueUuid),
    ...mv.multivariateFeatureOption.key && { key: mv.multivariateFeatureOption.key }
  })) : void 0;
}
function mapSegmentRuleModelToRule(rule) {
  return {
    type: rule.type,
    conditions: rule.conditions.map((condition) => ({
      property: condition.property,
      operator: condition.operator,
      value: condition.value
    })),
    rules: rule.rules.map((subRule) => mapSegmentRuleModelToRule(subRule))
  };
}
function mapIdentityOverridesToSegments(identityOverrides) {
  const segments = {};
  const featuresToIdentifiers = /* @__PURE__ */ new Map();
  for (const identity of identityOverrides) {
    if (!identity.identityFeatures || identity.identityFeatures.length === 0) {
      continue;
    }
    const sortedFeatures = [...identity.identityFeatures].sort((a, b) => a.feature.name.localeCompare(b.feature.name));
    const overridesKey = sortedFeatures.map((fs) => ({
      key: fs.djangoID?.toString() || fs.featurestateUUID,
      name: fs.feature.name,
      enabled: fs.enabled,
      value: fs.getValue(),
      variants: mapFeatureStateVariants(fs),
      priority: -Infinity,
      metadata: {
        id: fs.feature.id
      }
    }));
    const overridesHash = createHash3("sha1").update(JSON.stringify(overridesKey.map(({ key, ...rest2 }) => rest2), (_, value) => typeof value === "bigint" ? value.toString() : value)).digest("hex");
    if (!featuresToIdentifiers.has(overridesHash)) {
      featuresToIdentifiers.set(overridesHash, { identifiers: [], overrides: overridesKey });
    }
    featuresToIdentifiers.get(overridesHash).identifiers.push(identity.identifier);
  }
  for (const [overrideHash, { identifiers, overrides }] of featuresToIdentifiers.entries()) {
    const segmentKey = `identity_override_${overrideHash}`;
    segments[segmentKey] = {
      key: segmentKey,
      name: IDENTITY_OVERRIDE_SEGMENT_NAME,
      rules: [
        {
          type: "ALL",
          conditions: [
            {
              property: "$.identity.identifier",
              operator: "IN",
              value: identifiers.join(",")
            }
          ]
        }
      ],
      metadata: {
        source: SegmentSource.IDENTITY_OVERRIDE
      },
      overrides
    };
  }
  return segments;
}

// ../../node_modules/.pnpm/@flagsmith+nodejs@9.5.0/node_modules/@flagsmith/nodejs/build/esm/sdk/index.js
var DEFAULT_API_URL2 = "https://edge.api.flagsmith.com/api/v1/";
var DEFAULT_REQUEST_TIMEOUT_SECONDS = 10;
var Flagsmith = class {
  environmentKey = void 0;
  apiUrl = void 0;
  analyticsUrl = void 0;
  customHeaders;
  agent;
  requestTimeoutMs;
  enableLocalEvaluation = false;
  environmentRefreshIntervalSeconds = 60;
  retries;
  enableAnalytics = false;
  defaultFlagHandler;
  environmentFlagsUrl;
  identitiesUrl;
  environmentUrl;
  environmentDataPollingManager;
  environment;
  offlineMode = false;
  offlineHandler = void 0;
  identitiesWithOverridesByIdentifier;
  cache;
  onEnvironmentChange;
  analyticsProcessor;
  eventProcessor;
  logger;
  customFetch;
  requestRetryDelayMilliseconds;
  /**
   * Creates a new {@link Flagsmith} client.
   *
   * If using local evaluation, the environment will be fetched lazily when needed by any method. Polling the
   * environment for updates will start after {@link environmentRefreshIntervalSeconds} once the client is created.
   * @param data The {@link FlagsmithConfig} options for this client.
   */
  constructor(data) {
    this.agent = data.agent;
    this.customFetch = data.fetch ?? fetch;
    this.environmentKey = data.environmentKey;
    this.apiUrl = data.apiUrl || DEFAULT_API_URL2;
    this.customHeaders = data.customHeaders;
    this.requestTimeoutMs = 1e3 * (data.requestTimeoutSeconds ?? DEFAULT_REQUEST_TIMEOUT_SECONDS);
    this.requestRetryDelayMilliseconds = data.requestRetryDelayMilliseconds ?? 1e3;
    this.enableLocalEvaluation = data.enableLocalEvaluation;
    this.environmentRefreshIntervalSeconds = data.environmentRefreshIntervalSeconds || this.environmentRefreshIntervalSeconds;
    this.retries = data.retries;
    this.enableAnalytics = data.enableAnalytics || false;
    this.defaultFlagHandler = data.defaultFlagHandler;
    this.onEnvironmentChange = (error, result2) => data.onEnvironmentChange?.(error, result2);
    this.logger = data.logger || (0, import_pino3.pino)();
    this.offlineMode = data.offlineMode || false;
    this.offlineHandler = data.offlineHandler;
    if (this.offlineMode && !this.offlineHandler) {
      throw new Error("ValueError: offlineHandler must be provided to use offline mode.");
    } else if (this.defaultFlagHandler && this.offlineHandler) {
      throw new Error("ValueError: Cannot use both defaultFlagHandler and offlineHandler.");
    }
    if (!!data.cache) {
      this.cache = data.cache;
    }
    if (!this.offlineMode) {
      if (!this.environmentKey) {
        throw new Error("ValueError: environmentKey is required.");
      }
      const apiUrl = data.apiUrl || DEFAULT_API_URL2;
      this.apiUrl = apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`;
      this.analyticsUrl = this.analyticsUrl || new URL(ANALYTICS_ENDPOINT, new Request(this.apiUrl).url).href;
      this.environmentFlagsUrl = `${this.apiUrl}flags/`;
      this.identitiesUrl = `${this.apiUrl}identities/`;
      this.environmentUrl = `${this.apiUrl}environment-document/`;
      if (this.enableLocalEvaluation) {
        if (!this.environmentKey.startsWith("ser.")) {
          throw new Error("Using local evaluation requires a server-side environment key");
        }
        if (this.environmentRefreshIntervalSeconds > 0) {
          this.environmentDataPollingManager = new EnvironmentDataPollingManager(this, this.environmentRefreshIntervalSeconds, this.logger);
          this.environmentDataPollingManager.start();
        }
      }
      if (data.enableAnalytics) {
        this.analyticsProcessor = new AnalyticsProcessor({
          environmentKey: this.environmentKey,
          analyticsUrl: this.analyticsUrl,
          requestTimeoutMs: this.requestTimeoutMs,
          logger: this.logger
        });
      }
      if (data.eventProcessorConfig && !data.enableEvents) {
        throw new Error("ValueError: eventProcessorConfig requires enableEvents: true.");
      }
      if (data.enableEvents) {
        this.eventProcessor = new EventProcessor({
          ...data.eventProcessorConfig ?? {},
          environmentKey: this.environmentKey,
          fetch: this.customFetch,
          agent: this.agent,
          customHeaders: this.customHeaders,
          logger: this.logger
        });
        this.eventProcessor.start();
      }
    }
  }
  /**
   * Get all the default for flags for the current environment.
   *
   * @returns Flags object holding all the flags for the current environment.
   */
  async getEnvironmentFlags() {
    const cachedItem = !!this.cache && await this.cache.get(`flags`);
    if (!!cachedItem) {
      return cachedItem;
    }
    try {
      if (this.enableLocalEvaluation || this.offlineMode) {
        return await this.getEnvironmentFlagsFromDocument();
      }
      return await this.getEnvironmentFlagsFromApi();
    } catch (error) {
      if (!this.defaultFlagHandler) {
        throw new Error("getEnvironmentFlags failed and no default flag handler was provided", { cause: error });
      }
      this.logger.error(error, "getEnvironmentFlags failed");
      return new Flags({
        flags: {},
        defaultFlagHandler: this.defaultFlagHandler
      });
    }
  }
  /**
   * Get all the flags for the current environment for a given identity. Will also
      upsert all traits to the Flagsmith API for future evaluations. Providing a
      trait with a value of None will remove the trait from the identity if it exists.
   *
   * @param  {string} identifier a unique identifier for the identity in the current
          environment, e.g. email address, username, uuid
   * @param  {{[key:string]:any | TraitConfig}} traits? a dictionary of traits to add / update on the identity in
          Flagsmith, e.g. {"num_orders": 10} or {age: {value: 30, transient: true}}
   * @returns Flags object holding all the flags for the given identity.
   */
  async getIdentityFlags(identifier, traits, transient = false) {
    if (!identifier) {
      throw new Error("`identifier` argument is missing or invalid.");
    }
    const cacheKey = generateIdentityCacheKey(identifier, traits);
    const cachedItem = !!this.cache && await this.cache.get(cacheKey);
    if (!!cachedItem) {
      return cachedItem;
    }
    traits = traits || {};
    try {
      if (this.enableLocalEvaluation || this.offlineMode) {
        return await this.getIdentityFlagsFromDocument(identifier, traits || {});
      }
      return await this.getIdentityFlagsFromApi(identifier, traits, transient);
    } catch (error) {
      if (!this.defaultFlagHandler) {
        throw new Error("getIdentityFlags failed and no default flag handler was provided", { cause: error });
      }
      this.logger.error(error, "getIdentityFlags failed");
      return new Flags({
        flags: {},
        defaultFlagHandler: this.defaultFlagHandler
      });
    }
  }
  /**
   * Get a single flag for a given identity, recording a {@link FLAG_EXPOSURE_EVENT} if that
   * identity is enrolled in a running experiment on the feature.
   *
   * Flags are fetched exactly as {@link getIdentityFlags} fetches them, so traits are upserted and
   * the identity cache is used when one is configured.
   *
   * @param featureName the name of the feature to evaluate.
   * @param identifier a unique identifier for the identity in the current environment.
   * @param traits? a dictionary of traits to add / update on the identity in Flagsmith.
   * @returns the {@link Flag} for the given feature. If it was not found, the result of
   * {@link FlagsmithConfig.defaultFlagHandler}, or a disabled flag with `isDefault` set if there is
   * no handler.
   * @throws if {@link FlagsmithConfig.enableEvents} is not set.
   */
  async getExperimentFlag(featureName, identifier, traits) {
    if (!this.eventProcessor) {
      throw new Error("ValueError: enableEvents must be true to use getExperimentFlag.");
    }
    const flags = await this.getIdentityFlags(identifier, traits);
    const flag = flags.getFlag(featureName);
    if (!(flag instanceof Flag)) {
      this.logger.debug(`Not recording an exposure for "${featureName}": the feature was not found.`);
      return flag;
    }
    if (!flag.enabled) {
      this.logger.debug(`Not recording an exposure for "${featureName}": the feature is disabled.`);
      return flag;
    }
    if (!flag.experiment?.inExperiment) {
      this.logger.debug(`Not recording an exposure for "${featureName}": the identity is not enrolled in an experiment.`);
      return flag;
    }
    if (flag.variant === void 0) {
      this.logger.debug(`Not recording an exposure for "${featureName}": the flag has no variant.`);
      return flag;
    }
    this.trackExposureEvent(featureName, {
      identifier,
      value: flag.variant,
      traits,
      metadata: { experiment_id: flag.experiment.id }
    });
    return flag;
  }
  /**
   * Record a custom event, e.g. a conversion to reconcile with experiment exposures.
   *
   * @param event the event name. Names starting with `$` are reserved for Flagsmith.
   * @param opts? the identity, value, traits and metadata to record alongside the event.
   * @throws if {@link FlagsmithConfig.enableEvents} is not set, or if `event` starts with `$`.
   */
  trackEvent(event, opts) {
    if (!this.eventProcessor) {
      throw new Error("ValueError: enableEvents must be true to track events.");
    }
    if (event.startsWith("$")) {
      throw new Error(`ValueError: event names starting with "$" are reserved; use trackExposureEvent to record "${FLAG_EXPOSURE_EVENT}".`);
    }
    this.eventProcessor.trackEvent({
      event,
      identifier: opts?.identifier ?? null,
      value: opts?.value ?? null,
      traits: resolveTraitValues(opts?.traits),
      metadata: opts?.metadata ?? null
    });
  }
  /**
   * Record a {@link FLAG_EXPOSURE_EVENT} for a feature.
   *
   * {@link getExperimentFlag} records exposures on its own; use this method to record one for a
   * flag that was evaluated elsewhere.
   *
   * @param featureName the name of the feature the identity was exposed to.
   * @param opts the identity, value, traits and metadata to record alongside the exposure.
   * @throws if {@link FlagsmithConfig.enableEvents} is not set.
   */
  trackExposureEvent(featureName, opts) {
    if (!this.eventProcessor) {
      throw new Error("ValueError: enableEvents must be true to track events.");
    }
    if (!opts.identifier) {
      this.logger.warn(`Not recording an exposure for "${featureName}": an exposure requires an identifier to reconcile with conversion events.`);
      return;
    }
    this.eventProcessor.trackExposureEvent({
      featureName,
      identifier: opts.identifier,
      value: opts.value ?? null,
      traits: resolveTraitValues(opts.traits),
      metadata: opts.metadata ?? null
    });
  }
  /**
   * Send all buffered events to the Flagsmith events API now.
   *
   * Resolves once every event tracked before the call has been posted, dropped, or kept for the
   * next flush because the events API is unavailable. Resolves immediately
   * if {@link FlagsmithConfig.enableEvents} is not set.
   */
  async flushEvents() {
    await this.eventProcessor?.flush();
  }
  /**
   * Get the segments for the current environment for a given identity. Will also
      upsert all traits to the Flagsmith API for future evaluations. Providing a
      trait with a value of None will remove the trait from the identity if it exists.
   *
   * @param  {string} identifier a unique identifier for the identity in the current
          environment, e.g. email address, username, uuid
   * @param  {{[key:string]:any}} traits? a dictionary of traits to add / update on the identity in
          Flagsmith, e.g. {"num_orders": 10}
   * @returns Segments that the given identity belongs to.
   */
  async getIdentitySegments(identifier, traits) {
    if (!identifier) {
      throw new Error("`identifier` argument is missing or invalid.");
    }
    if (!this.enableLocalEvaluation) {
      this.logger.error("This function is only permitted with local evaluation.");
      return Promise.resolve([]);
    }
    traits = traits || {};
    const environment = await this.getEnvironment();
    const identityModel = this.getIdentityModel(environment, identifier, Object.keys(traits || {}).map((key) => ({
      key,
      value: isTraitConfig(traits?.[key]) ? traits[key].value : traits?.[key]
    })));
    const context = getEvaluationContext(environment, identityModel);
    if (!context) {
      throw new FlagsmithClientError("Local evaluation required to obtain identity segments");
    }
    const evaluationResult = getEvaluationResult(context);
    return SegmentModel.fromSegmentResult(evaluationResult.segments, context);
  }
  async fetchEnvironment() {
    const deferred = new Deferred();
    this.environmentPromise = deferred.promise;
    try {
      const environment = await this.getEnvironmentFromApi();
      this.environment = environment;
      if (environment.identityOverrides?.length) {
        this.identitiesWithOverridesByIdentifier = new Map(environment.identityOverrides.map((identity) => [identity.identifier, identity]));
      }
      deferred.resolve(environment);
      return deferred.promise;
    } catch (error) {
      deferred.reject(error);
      return deferred.promise;
    } finally {
      this.environmentPromise = void 0;
    }
  }
  /**
   * Fetch the latest environment state from the Flagsmith API to use for local flag evaluation.
   *
   * If the environment is currently being fetched, calling this method will not cause additional fetches.
   */
  async updateEnvironment() {
    try {
      if (this.environmentPromise) {
        await this.environmentPromise;
        return;
      }
      const environment = await this.fetchEnvironment();
      this.onEnvironmentChange(null, environment);
    } catch (e) {
      this.logger.error(e, "updateEnvironment failed");
      this.onEnvironmentChange(e);
    }
  }
  /**
   * Stop polling the environment and send any buffered events. Events tracked afterwards are
   * ignored.
   *
   * @param timeoutMs? how long to wait for the buffered events to be sent. Once it has passed,
   * the events still unsent are dropped and this resolves. Waits for them to be sent or dropped
   * if not set.
   */
  async close(timeoutMs) {
    this.environmentDataPollingManager?.stop();
    await this.eventProcessor?.stop(timeoutMs);
  }
  async getJSONResponse(url, method, body) {
    const headers = { "Content-Type": "application/json" };
    if (this.environmentKey) {
      headers["X-Environment-Key"] = this.environmentKey;
    }
    headers["User-Agent"] = getUserAgent();
    if (this.customHeaders) {
      for (const [k, v] of Object.entries(this.customHeaders)) {
        headers[k] = v;
      }
    }
    const data = await retryFetch(url, {
      dispatcher: this.agent,
      method,
      body: JSON.stringify(body),
      headers
    }, this.retries, this.requestTimeoutMs, this.requestRetryDelayMilliseconds, this.customFetch);
    if (data.status !== 200) {
      throw new FlagsmithAPIError(`Invalid request made to Flagsmith API. Response status code: ${data.status}`);
    }
    return { response: data, data: await data.json() };
  }
  /**
   * This promise ensures that the environment is retrieved before attempting to locally evaluate.
   */
  environmentPromise;
  /**
   * Returns the current environment, fetching it from the API if needed.
   *
   * Calling this method concurrently while the environment is being fetched will not cause additional requests.
   */
  async getEnvironment() {
    if (this.offlineHandler) {
      return this.offlineHandler.getEnvironment();
    }
    if (this.environment) {
      return this.environment;
    }
    if (!this.environmentPromise) {
      this.environmentPromise = this.fetchEnvironment();
    }
    return this.environmentPromise;
  }
  async getEnvironmentFromApi() {
    if (!this.environmentUrl) {
      throw new Error("`apiUrl` argument is missing or invalid.");
    }
    const startTime = Date.now();
    const documents = [];
    let url = this.environmentUrl;
    let loggedWarning = false;
    while (true) {
      try {
        if (!loggedWarning) {
          const elapsedMs = Date.now() - startTime;
          if (elapsedMs > this.environmentRefreshIntervalSeconds * 1e3) {
            this.logger.warn(`Environment document retrieval exceeded the polling interval of ${this.environmentRefreshIntervalSeconds} seconds.`);
            loggedWarning = true;
          }
        }
        const { response, data } = await this.getJSONResponse(url, "GET");
        documents.push(data);
        const linkHeader = response.headers.get("link");
        if (linkHeader) {
          const nextMatch = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
          if (nextMatch) {
            const relativeUrl = decodeURIComponent(nextMatch[1]);
            url = new URL(relativeUrl, this.apiUrl).href;
            continue;
          }
        }
        break;
      } catch (error) {
        throw error;
      }
    }
    const compiledDocument = documents[0];
    for (let i = 1; i < documents.length; i++) {
      compiledDocument.identity_overrides = compiledDocument.identity_overrides || [];
      compiledDocument.identity_overrides.push(...documents[i].identity_overrides || []);
    }
    return buildEnvironmentModel(compiledDocument);
  }
  async getEnvironmentFlagsFromDocument() {
    const environment = await this.getEnvironment();
    const context = getEvaluationContext(environment, void 0, void 0, true);
    if (!context) {
      throw new FlagsmithClientError("Unable to get flags. No environment present.");
    }
    const evaluationResult = getEvaluationResult(context);
    const flags = Flags.fromEvaluationResult(evaluationResult);
    if (!!this.cache) {
      await this.cache.set("flags", flags);
    }
    return flags;
  }
  async getIdentityFlagsFromDocument(identifier, traits) {
    const environment = await this.getEnvironment();
    const identityModel = this.getIdentityModel(environment, identifier, Object.keys(traits).map((key) => ({
      key,
      value: isTraitConfig(traits[key]) ? traits[key].value : traits[key]
    })));
    const context = getEvaluationContext(environment, identityModel);
    if (!context) {
      throw new FlagsmithClientError("Unable to get flags. No environment present.");
    }
    const evaluationResult = getEvaluationResult(context);
    const flags = Flags.fromEvaluationResult(evaluationResult, this.defaultFlagHandler, this.analyticsProcessor);
    if (!!this.cache) {
      await this.cache.set(generateIdentityCacheKey(identifier, traits), flags);
    }
    return flags;
  }
  async getEnvironmentFlagsFromApi() {
    if (!this.environmentFlagsUrl) {
      throw new Error("`apiUrl` argument is missing or invalid.");
    }
    const { data: apiFlags } = await this.getJSONResponse(this.environmentFlagsUrl, "GET");
    const flags = Flags.fromAPIFlags({
      apiFlags,
      analyticsProcessor: this.analyticsProcessor,
      defaultFlagHandler: this.defaultFlagHandler
    });
    if (!!this.cache) {
      await this.cache.set("flags", flags);
    }
    return flags;
  }
  async getIdentityFlagsFromApi(identifier, traits, transient = false) {
    if (!this.identitiesUrl) {
      throw new Error("`apiUrl` argument is missing or invalid.");
    }
    const data = generateIdentitiesData(identifier, traits, transient);
    const { data: jsonResponse } = await this.getJSONResponse(this.identitiesUrl, "POST", data);
    const flags = Flags.fromAPIFlags({
      apiFlags: jsonResponse["flags"],
      analyticsProcessor: this.analyticsProcessor,
      defaultFlagHandler: this.defaultFlagHandler
    });
    if (!!this.cache) {
      await this.cache.set(generateIdentityCacheKey(identifier, traits), flags);
    }
    return flags;
  }
  getIdentityModel(environment, identifier, traits) {
    const traitModels = traits.map((trait) => new TraitModel(trait.key, trait.value));
    let identityWithOverrides = this.identitiesWithOverridesByIdentifier?.get(identifier);
    if (identityWithOverrides) {
      identityWithOverrides.updateTraits(traitModels);
      return identityWithOverrides;
    }
    return new IdentityModel("0", traitModels, [], environment.apiKey, identifier);
  }
};

// src/commands/probe.ts
var PROBE_USAGE = `Usage: twoheads probe --env <environment key> --flag <name> --event <event> [--visitors 200] [--rate 0.3] [--api-url <url>]

Sends a labelled smoke test through a running experiment: every simulated visitor gets an exposure,
and exactly the same share converts in every arm. It proves the wiring and can never pick a winner.`;
function probePlan(arms, rate) {
  const seen = /* @__PURE__ */ new Map();
  return arms.map((arm) => {
    const c = seen.get(arm) ?? 0;
    seen.set(arm, c + 1);
    return { arm, convert: Math.floor((c + 1) * rate) > Math.floor(c * rate) };
  });
}
async function runProbeCommand(argv, env) {
  let values;
  try {
    ({ values } = parseArgs2({
      args: argv,
      options: {
        env: { type: "string" },
        flag: { type: "string" },
        event: { type: "string" },
        visitors: { type: "string", default: "200" },
        rate: { type: "string", default: "0.3" },
        "api-url": { type: "string" }
      }
    }));
  } catch (e) {
    return { code: 2, stdout: "", stderr: `${e.message}

${PROBE_USAGE}
` };
  }
  const { env: envKey, flag, event } = values;
  const visitors = Number(values.visitors);
  const rate = Number(values.rate);
  if (!envKey || !flag || !event || !(visitors > 0) || !(rate > 0 && rate < 1))
    return { code: 2, stdout: "", stderr: `${PROBE_USAGE}
` };
  const apiUrl = resolveApiUrl(values["api-url"], env);
  const flagsmith = new Flagsmith({
    environmentKey: envKey,
    enableEvents: true,
    ...isFlagsmithCloud(apiUrl) ? {} : { apiUrl: `${apiUrl}/api/v1/`, eventProcessorConfig: { eventsApiUrl: `${apiUrl}/api/` } }
  });
  const run = randomUUID().slice(0, 8);
  const served = [];
  const ids = [];
  for (let i = 0; i < visitors; i++) {
    const identifier = `twoheads-probe-${run}-${i}`;
    const f = await flagsmith.getExperimentFlag(flag, identifier, { twoheads_probe: true });
    ids.push(identifier);
    served.push(String(f.value ?? "control"));
  }
  const plan = probePlan(served, rate);
  plan.forEach((p, i) => {
    if (p.convert) flagsmith.trackEvent(event, { identifier: ids[i] });
  });
  await flagsmith.close(1e4);
  const arms = [...new Set(served)];
  const lines = arms.map((a) => {
    const rows = plan.filter((p) => p.arm === a);
    return `  ${a.padEnd(16)} ${String(rows.length).padStart(5)} exposed  ${String(rows.filter((p) => p.convert).length).padStart(5)} converted`;
  });
  return {
    code: 0,
    stdout: `Probe ${run}: ${visitors} simulated visitors on ${flag}, ${Math.round(rate * 100)}% conversion in every arm.
${lines.join("\n")}
Synthetic traffic: it proves the wiring, not a winner. Identifiers start with twoheads-probe-${run}-.
`,
    stderr: ""
  };
}

// src/index.ts
var HELP = `twoheads \u2014 catch A/B tests that can only land one way

${CHECK_USAGE}

${PROBE_USAGE}

Usage: twoheads approve [request id]

Approve an agent's request to start, pause or complete an experiment (lists waiting requests without an id).
Needs a person at a terminal: the request is shown in full and the experiment id has to be typed back.
`;
var [command, ...rest] = process.argv.slice(2);
var out = command === "check" ? await runCheckCommand(rest, process.env) : command === "probe" ? await runProbeCommand(rest, process.env) : command === "approve" ? await runApproveCommand(rest, process.env, realTerminal()) : { code: command && command !== "help" && command !== "--help" ? 2 : 0, stdout: HELP, stderr: "" };
process.stdout.write(out.stdout);
process.stderr.write(out.stderr);
process.exitCode = out.code;
