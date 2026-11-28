const fs = require('fs');
let code = fs.readFileSync('src/components/AssetRegistry.tsx', 'utf8');

code = code.replace(/<tr key=\{i\} className="border-b border-slate-800\/50 hover:bg-slate-800\/20 transition-colors cursor-pointer" onClick=\{\(\) => setExpandedAsset\(expandedAsset === ast.id \? null : ast.id\)\}>/, '<React.Fragment key={i}>\n                      <tr className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors cursor-pointer" onClick={() => setExpandedAsset(expandedAsset === ast.id ? null : ast.id)}>');

code = code.replace(/<\/tr>[\s]*?\{expandedAsset === ast\.id && \(/, '</tr>\n                      {expandedAsset === ast.id && (');

code = code.replace(/<\/tr>[\s]*?\)\}[\s]*?\);/, '</tr>\n                      )}\n                    </React.Fragment>\n                    );');

fs.writeFileSync('src/components/AssetRegistry.tsx', code);
