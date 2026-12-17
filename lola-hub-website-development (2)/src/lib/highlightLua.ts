export type TokenType =
  | "plain"
  | "comment"
  | "string"
  | "number"
  | "keyword"
  | "builtin"
  | "function";

export type Token = {
  type: TokenType;
  value: string;
};

/**
 * Palavras-chave, bibliotecas e funções nativas do Lua.
 * A ordem das alternativas importa: comentário, string, número, palavra-chave,
 * nativo e, por último, chamada de função.
 */
const TOKEN_PATTERN =
  /(--[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(\b(?:and|break|do|else|elseif|end|false|for|function|if|in|local|nil|not|or|repeat|return|then|true|until|while)\b)|(\b(?:game|workspace|script|warn|print|pcall|loadstring|setfenv|getfenv|tostring|tonumber|type|require|assert|error|task|os|math|string|table)\b)|([A-Za-z_][A-Za-z0-9_]*)(?=\s*\()/g;

function typeOfMatch(match: RegExpExecArray): TokenType {
  if (match[1]) return "comment";
  if (match[2]) return "string";
  if (match[3]) return "number";
  if (match[4]) return "keyword";
  if (match[5]) return "builtin";
  return "function";
}

export function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null = null;

  TOKEN_PATTERN.lastIndex = 0;
  while ((match = TOKEN_PATTERN.exec(line)) !== null) {
    if (match[0].length === 0) {
      TOKEN_PATTERN.lastIndex += 1;
      continue;
    }
    if (match.index > cursor) {
      tokens.push({ type: "plain", value: line.slice(cursor, match.index) });
    }
    tokens.push({ type: typeOfMatch(match), value: match[0] });
    cursor = match.index + match[0].length;
  }

  if (cursor < line.length) {
    tokens.push({ type: "plain", value: line.slice(cursor) });
  }

  return tokens;
}

/** Converte o código em linhas de tokens. Nada aqui é executado. */
export function tokenizeLua(code: string): Token[][] {
  return code.replace(/\r\n/g, "\n").split("\n").map(tokenizeLine);
}
