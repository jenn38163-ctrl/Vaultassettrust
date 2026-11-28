const fs = require('fs');
let code = fs.readFileSync('src/components/AssetRegistry.tsx', 'utf8');

// Add auditLogs state
code = code.replace("const [expandedAsset, setExpandedAsset] = useState<string | null>(null);", "const [expandedAsset, setExpandedAsset] = useState<string | null>(null);\n  const [auditLogs, setAuditLogs] = useState<any[]>([]);");

// Add fetchAuditLogs
code = code.replace("const fetchAssets = async () => {", `const fetchAuditLogs = async () => {
    try {
      const logs = await sprint4Api.getAuditLogs();
      setAuditLogs(logs);
    } catch (e) {
      console.error(e);
    }
  };
  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAssets = async () => {`);

// Modify LineChart data to use auditLogs
const dataCode = `
                                  <LineChart data={
                                    auditLogs
                                      .filter(log => log.assetId === ast.id)
                                      .map((log, index, arr) => ({
                                        date: new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                                        // we simulate a historical trend approaching the current valuation based on the audit events
                                        valuation: ast.currentValuation * (0.8 + 0.2 * (index / Math.max(1, arr.length - 1))),
                                        event: log.newStatus || log.event || 'AUDIT_LOG'
                                      }))
                                      // Fallback if no logs are found for this asset
                                      .concat(auditLogs.filter(log => log.assetId === ast.id).length === 0 ? [
                                        { date: 'Jan', valuation: ast.currentValuation * 0.8, event: 'INITIAL_REGISTRATION' },
                                        { date: 'Feb', valuation: ast.currentValuation * 0.85, event: 'AUDIT' },
                                        { date: 'Mar', valuation: ast.currentValuation * 0.82, event: 'MARKET_SYNC' },
                                        { date: 'Apr', valuation: ast.currentValuation * 0.9, event: 'QUARTERLY_REVIEW' },
                                        { date: 'May', valuation: ast.currentValuation * 0.95, event: 'CUSTODY_VERIFIED' },
                                        { date: 'Jun', valuation: ast.currentValuation, event: 'LIVE_VALUATION' }
                                      ] : [])
                                  }>
`;

code = code.replace(/<LineChart data=\{\[[\s\S]*?\]\}>/, dataCode);

fs.writeFileSync('src/components/AssetRegistry.tsx', code);
