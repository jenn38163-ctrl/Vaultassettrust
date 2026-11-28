const fs = require('fs');
const content = fs.readFileSync('src/components/Reconciliation.tsx', 'utf8');

const replacement = `                </div>
              )}

              {/* Sub-tab 10: FRAUD ORCHESTRATION */}
              {guideSubTab === 'fraud' && (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                  <div>
                    <h4 className="text-md font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-indigo-500" />
                      Fraud Orchestration Director API
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Simulate identity verification and account verification requests.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
                    {/* API List */}
                    <div className="lg:col-span-3 space-y-2">
                      {[
                        { id: 'identity_verification', name: 'Identity Verification' },
                        { id: 'account_verification', name: 'Account Verification' }
                      ].map((api) => (
                        <button
                          key={api.id}
                          onClick={() => setFraudTab(api.id as any)}
                          className={\`w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all border \${
                            fraudTab === api.id
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                              : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200'
                          }\`}
                        >
                          {api.name}
                        </button>
                      ))}
                    </div>

                    {/* API Playground */}
                    <div className="lg:col-span-9 bg-slate-900 rounded-[2rem] border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[600px]">
                      {/* Header */}
                      <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase rounded tracking-widest border border-emerald-500/20">
                              {fraudOrchestrationSchemas[fraudTab]?.method || 'POST'}
                            </span>
                            <span className="text-xs font-mono text-slate-300">
                              {fraudOrchestrationSchemas[fraudTab]?.endpoint || '/od/v1/...'}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            addToast(\`\${fraudTab.replace('_', ' ').toUpperCase()} Triggered\`);
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                        >
                          <Send size={14} /> Simulate Request
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 flex-1 min-h-0 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                        {/* Request Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Request Payload (JSON)</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-slate-300 font-mono">
                              {fraudOrchestrationSchemas[fraudTab]?.request ? JSON.stringify(fraudOrchestrationSchemas[fraudTab].request, null, 2) : '// No Request Body Required'}
                            </pre>
                          </div>
                        </div>

                        {/* Response Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mock Response</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-emerald-400/90 font-mono">
                              {JSON.stringify(fraudOrchestrationSchemas[fraudTab]?.response || { error: 'Schema not found' }, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          )}`;

const newContent = content.replace("                </div>\n              )}\n\n            </motion.div>\n          )}", replacement);
fs.writeFileSync('src/components/Reconciliation.tsx', newContent);
