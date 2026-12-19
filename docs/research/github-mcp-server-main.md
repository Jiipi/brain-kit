# github-mcp-server-main

- Role: Tool/MCP/integration
- Purpose: Official GitHub MCP server exposing repository and collaboration tools.
- Architecture: Go server with toolsets, transports, GitHub clients, authorization, and tests.
- Inferred version: snapshot (no release version detected) (content inspection)
- License: MIT
- Snapshot SHA-256: `2a7fa4d85b7d582674cc21ca9d0414ab487fe9c58f442ce20e3a9fb32d7cb272`
- Inventory: 541 files/symlinks, 4,477,980 bytes
- Unique semantic review set: 352 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Offer a disabled integration preset and environment-secret guidance only.

## Entrypoints

- `cmd/github-mcp-server/main.go` — b000e9d7de619b340cc927751f3e5ed373b54401ba15ed6575dbc68199640dec
- `pkg` — 06c9507d50b2549ea385852813e08c98bcc1b5d1eaef087bd995cdc62d9090b6
- `internal` — ddac9bbd3c727e3c044f959dd0d87df4f7478dc3fc007201b41ac43a130fde45

## Patterns worth using

- explicit toolsets
- least-privilege auth
- read-only mode

## Limits

- network and GitHub token required
- large external tool surface

## License evidence

- `LICENSE` — 9e48ecfa18e2b15169746a3c97beda4d1d6c6796097038498ca434ca7e0ccd44
- `third-party/github.com/aymerick/douceur/LICENSE` — a91ec19456c4efb3d9fc22dc9c1ec60ec3701a9e8f4be511ebcf908c04288ffb
- `third-party/github.com/fsnotify/fsnotify/LICENSE` — 2dfbe6d2b5eb18b55148f3805d88648a09e0d17e38428123259afb08c8996e37
- `third-party/github.com/github/github-mcp-server/LICENSE` — 9e48ecfa18e2b15169746a3c97beda4d1d6c6796097038498ca434ca7e0ccd44
- `third-party/github.com/go-chi/chi/v5/LICENSE` — a2d51b7515acfaff2f7a88688650f2fc4fd99561383e72bba2305e3db59a1647
- `third-party/github.com/go-viper/mapstructure/v2/LICENSE` — 22adc4abdece712a737573672f082fd61ac2b21df878efb87ffcff4354a07f26
- `third-party/github.com/google/go-github/v89/github/LICENSE` — 8461c85d96b70f125b738d807b362b50d1014f16fd4ee549215eaa03d4a809a1
- `third-party/github.com/google/go-querystring/query/LICENSE` — d906c9396b6805d16bbaaa8844c58a44c46159bfe494443c1e4cfbc791103dcc
- `third-party/github.com/google/jsonschema-go/jsonschema/LICENSE` — 2d56c53449691d85d9aea245eb8dac12713e9075d70d5557b82ae1e94805b357
- `third-party/github.com/gorilla/css/scanner/LICENSE` — af11d643d903cb178a641d7512879285287844f7a6c0611e2d0c6b131e50188b
- `third-party/github.com/inconshreveable/mousetrap/LICENSE` — 4819582701f150b28a563a6cd8ed0bf5a754e3c67b90ad38d78ba4131bf77795
- `third-party/github.com/josephburnett/jd/v2/LICENSE` — 7db445fe94ae6fb0c5ab69a6b47ec38a0e4b6d5a38f9d1493c0d8cb7c8ad2516
- `third-party/github.com/lithammer/fuzzysearch/fuzzy/LICENSE` — d2e98cf1530c13d97df36a890831a2a1adb0a4580af192b6477bdac7f7af2461
- `third-party/github.com/microcosm-cc/bluemonday/LICENSE.md` — a8e8489f1168b5f3e0ebb43d7fe1c78a2fd7db9939c1a6cb555940a4b631f8d2
- `third-party/github.com/modelcontextprotocol/go-sdk/LICENSE` — af679003d933f045393a6a029f43da113f9ae364eac651d9ae268392985580f5
- `third-party/github.com/muesli/cache2go/LICENSE.txt` — 4b5e7a778c545c503ebebb79e10d71fbe1abe032a6e3c575a2e3052020435350
- `third-party/github.com/pelletier/go-toml/v2/LICENSE` — 26844e4b53c5adec04e557fd7dfef281cc0205a7d355626b1c68b778b99e9e7b
- `third-party/github.com/sagikazarmark/locafero/LICENSE` — c4129f2c2a5eb20e4ac7b2535dab899fde485865106a15189726e2db68ff3483
- `third-party/github.com/segmentio/asm/LICENSE` — e2a78de21d6d8ded2dff0f3189cd32e011630d785da127ebfbc8949012c0947b
- `third-party/github.com/segmentio/encoding/LICENSE` — d6d71a1f7dc6539e371120cc7af6e3257e55ca79634d473211f217b8965b0f16
- `third-party/github.com/shurcooL/githubv4/LICENSE` — 3e943be32a1cc9b52f52b10089a6a0775ab5998f5f801325e990a5abfb41e770
- `third-party/github.com/shurcooL/graphql/LICENSE` — 3e943be32a1cc9b52f52b10089a6a0775ab5998f5f801325e990a5abfb41e770
- `third-party/github.com/sourcegraph/conc/LICENSE` — e3dfc7ac698a5b64eefc720531595b9d6e3f6c5da7f741ef15e453709e173ee2
- `third-party/github.com/spf13/afero/LICENSE.txt` — 5e3400b93bbb099e83e52bab885e7441750673c21f97988ca3f1240639b63283
- `third-party/github.com/spf13/cast/LICENSE` — feb6d17a0e7a64e5ab0f7e2b0e0ee3e69c1a6396626fd554dc0cddaa06851b44
- `third-party/github.com/spf13/cobra/LICENSE.txt` — 5e3400b93bbb099e83e52bab885e7441750673c21f97988ca3f1240639b63283
- `third-party/github.com/spf13/pflag/LICENSE` — b8514c577c1c4b46cee454d5a882b15fa411e72c5bd7f801f241591789fce61a
- `third-party/github.com/spf13/viper/LICENSE` — feb6d17a0e7a64e5ab0f7e2b0e0ee3e69c1a6396626fd554dc0cddaa06851b44
- `third-party/github.com/subosito/gotenv/LICENSE` — 1fd29c692f599736d92f7c02b7826836c0d2ccc838689b21822f4ce0253c39df
- `third-party/github.com/yosida95/uritemplate/v3/LICENSE` — 0761aadfb1921103752869ee942d4a71bdd54494697684d4b13dc17ad9781191
- `third-party/go.yaml.in/yaml/v3/LICENSE` — d18f6323b71b0b768bb5e9616e36da390fbd39369a81807cca352de4e4e6aa0b
- `third-party/go.yaml.in/yaml/v3/NOTICE` — f6c2dd3a67b576eafb89b80200b8b1627230bf3821a0c14cb99a22ac19107d00
- `third-party/golang.org/x/net/html/LICENSE` — 911f8f5782931320f5b8d1160a76365b83aea6447ee6c04fa6d5591467db9dad
- `third-party/golang.org/x/oauth2/LICENSE` — 911f8f5782931320f5b8d1160a76365b83aea6447ee6c04fa6d5591467db9dad
- `third-party/golang.org/x/sync/errgroup/LICENSE` — 911f8f5782931320f5b8d1160a76365b83aea6447ee6c04fa6d5591467db9dad
- `third-party/golang.org/x/sys/LICENSE` — 911f8f5782931320f5b8d1160a76365b83aea6447ee6c04fa6d5591467db9dad
- `third-party/golang.org/x/text/LICENSE` — 911f8f5782931320f5b8d1160a76365b83aea6447ee6c04fa6d5591467db9dad
- `third-party/golang.org/x/time/rate/LICENSE` — 911f8f5782931320f5b8d1160a76365b83aea6447ee6c04fa6d5591467db9dad

## Review classification

- binary-or-media: 62
- duplicate-content: 9
- fixture-or-snapshot: 116
- generated-lockfile: 2
- unique-source-test-config-or-doc: 352

The complete per-file SHA-256 inventory is in `research/inventory/github-mcp-server-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.
