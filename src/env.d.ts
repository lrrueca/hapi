interface ImportMetaEnv {
  readonly PROD: Boolean;
  readonly APPKEY: String;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface HonoEnv {
  Variable: {
    userId?: string;
    accountId?: string;
  };
  Bindings: {
    APPKEY: string;
    PROD: boolean;
    DB?: any;
  };
}
