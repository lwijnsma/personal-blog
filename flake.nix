{
  description = "Personal blog development environment with Node.js 26 and Yarn 4 via Corepack";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      supportedSystems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      forEachSupportedSystem = f: nixpkgs.lib.genAttrs supportedSystems (system: f {
        pkgs = import nixpkgs { inherit system; };
      });
    in
    {
      devShells = forEachSupportedSystem ({ pkgs }: {
        default = pkgs.mkShell {
          packages = with pkgs; [
            nodejs_26
          ];

          shellHook = ''
            export COREPACK_HOME="$HOME/.cache/corepack"
            mkdir -p "$COREPACK_HOME"
            # Enable corepack pointing to a writable user cache directory
            corepack enable --install-directory "$HOME/.local/bin"
            export PATH="$HOME/.local/bin:$PATH"
            echo "Personal blog dev environment loaded (Node.js $(node --version))"
          '';
        };
      });
    };
}
