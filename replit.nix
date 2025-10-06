
{ pkgs }: {
  deps = [
    # --- Python untuk backend FastAPI ---
    pkgs.python311
    pkgs.python311Packages.pip
    pkgs.python311Packages.setuptools
    pkgs.python311Packages.wheel

    # --- Node.js untuk frontend React/Vite ---
    pkgs.nodejs-18_x
    pkgs.yarn

    # --- Tools tambahan ---
    pkgs.git
  ];
}
