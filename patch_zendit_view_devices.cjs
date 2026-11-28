const fs = require('fs');
let code = fs.readFileSync('src/ZenditView.tsx', 'utf8');

const enhancedCard = `
                      <div key={dev.id} className="p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5 min-w-0 pr-4 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {dev.name.includes('Chromebook') ? (
                              <Laptop className="w-4 h-4 text-slate-500 shrink-0" />
                            ) : (
                              <Smartphone className="w-4 h-4 text-indigo-600 shrink-0" />
                            )}
                            <span className="font-bold text-sm text-slate-800">{dev.name}</span>
                            {dev.model && (
                              <span className="bg-slate-200 text-slate-700 text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                                {dev.model}
                              </span>
                            )}
                            {isCurrent && (
                              <span className="bg-emerald-50 text-emerald-700 text-[10px] px-2 py-0.5 rounded-full font-semibold border border-emerald-100">
                                This Device
                              </span>
                            )}
                          </div>

                          {dev.phoneNumber && (
                            <p className="text-xs font-mono font-bold text-indigo-700">
                              Phone: {dev.phoneNumber} {dev.network ? \`(\${dev.network})\` : ''}
                            </p>
                          )}

                          {dev.serialNumber && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] font-mono text-slate-600 bg-white p-2 rounded border border-slate-200">
                              <div><strong className="text-slate-400">SERIAL:</strong> {dev.serialNumber}</div>
                              {dev.eid && <div><strong className="text-slate-400">EID:</strong> {dev.eid.substring(0, 12)}...</div>}
                              {dev.imei1 && <div><strong className="text-slate-400">IMEI 1:</strong> {dev.imei1}</div>}
                              {dev.imei2 && <div><strong className="text-slate-400">IMEI 2:</strong> {dev.imei2}</div>}
                              {dev.wifiMac && <div><strong className="text-slate-400">Wi-Fi MAC:</strong> {dev.wifiMac}</div>}
                              {dev.bluetoothMac && <div><strong className="text-slate-400">BT MAC:</strong> {dev.bluetoothMac}</div>}
                            </div>
                          )}

                          {dev.linkedWallets && dev.linkedWallets.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {dev.linkedWallets.map((wallet: string, idx: number) => (
                                <span key={idx} className="bg-indigo-50 text-indigo-800 text-[9px] px-1.5 py-0.5 rounded border border-indigo-100 font-semibold">
                                  {wallet}
                                </span>
                              ))}
                            </div>
                          )}

                          <p className="text-[10px] text-slate-400 font-mono truncate">{dev.userAgent || 'Unknown User-Agent'}</p>
                          <div className="text-[10px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span>Status: <strong className={dev.status === 'AUTHORIZED' ? 'text-emerald-600 font-bold' : 'text-slate-500'}>{dev.status}</strong></span>
                            {dev.userEmail && <span>• Email: <strong className="text-slate-600">{dev.userEmail}</strong></span>}
                            {dev.lastActive && (
                              <span>• Last Active: {new Date(dev.lastActive).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</span>
                            )}
                          </div>
                        </div>

                        {/* Revoke option */}
                        {dev.status === 'AUTHORIZED' && (
                          <button
                            onClick={() => handleRevokeDevice(dev.id)}
                            className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors shrink-0 self-start md:self-center"
                            title="Revoke Device Access"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
`;

code = code.replace(/<div key=\{dev\.id\} className="p-4 bg-slate-50\/50 hover:bg-slate-50 transition-colors flex items-center justify-between">[\s\S]*?<\/div>\n                      \);/m, enhancedCard + "                      );");

fs.writeFileSync('src/ZenditView.tsx', code);
console.log('Successfully updated ZenditView.tsx hardware card rendering');
