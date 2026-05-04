import React, { useState, useEffect, useCallback } from 'react';
import {
  submitCurriculum,
  approveCurriculum,
  rejectCurriculum,
  publishCurriculum,
  getPendingCurricula,
  getCurriculumHistory,
  getPublishedCurriculumByDept,
  getWorkflowStatus,
  getCurriculumNotifications,
  markAllNotificationsRead,
} from '../../api/timetableAPI';
import {
  canSubmitCurriculum,
  canReviewCurriculum,
  canPublishCurriculum,
  canViewAllCurriculum,
  isReadOnlyCurriculumRole,
  getCurrentRole,
  getCurrentDept,
  getCurrentName,
} from '../../utils/roleUtils';

// ─── Status chip config ───────────────────────────────────────────────────────
const STATUS_CONFIG = {
  DRAFT: { label: 'Draft', bg: '#F3F4F6', color: '#374151', icon: '📝' },
  PENDING_REVIEW: { label: 'Pending Review', bg: '#FEF3C7', color: '#92400E', icon: '⏳' },
  APPROVED: { label: 'Approved', bg: '#D1FAE5', color: '#065F46', icon: '✅' },
  REJECTED: { label: 'Rejected', bg: '#FEE2E2', color: '#991B1B', icon: '❌' },
  PUBLISHED: { label: 'Published', bg: '#DBEAFE', color: '#1E40AF', icon: '🌐' },
  NONE: { label: 'No Curriculum', bg: '#F9FAFB', color: '#9CA3AF', icon: '—' },
};

const StatusChip = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.NONE;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      backgroundColor: cfg.bg, color: cfg.color,
      padding: '4px 12px', borderRadius: '20px',
      fontSize: '12px', fontWeight: 700,
    }}>
      {cfg.icon} {cfg.label}
    </span>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const CurriculumWorkflowPanel = ({ activeDept, activeSem, onWorkflowChange }) => {
  const role = getCurrentRole();
  const myDept = getCurrentDept();
  const myName = getCurrentName();

  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Principal review state
  const [pendingList, setPendingList] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [expandedPending, setExpandedPending] = useState(null);

  // Reject dialog
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null); // {dept, sem}
  const [rejectRemarks, setRejectRemarks] = useState('');

  // Publish confirmation
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);


  const flash = (msg, isErr = false) => {
    if (isErr) { setActionErr(msg); setTimeout(() => setActionErr(''), 5000); }
    else { setActionMsg(msg); setTimeout(() => setActionMsg(''), 4000); }
  };

  // ── Load workflow status ────────────────────────────────────────────────────
  const loadWorkflow = useCallback(async () => {
    if (!activeDept || !activeSem) return;
    setLoading(true);
    try {
      const data = await getWorkflowStatus(activeDept, activeSem);
      setWorkflow(data);
    } catch {
      setWorkflow({ status: 'NONE' });
    } finally {
      setLoading(false);
    }
  }, [activeDept, activeSem]);

  useEffect(() => { loadWorkflow(); }, [loadWorkflow]);

  // ── Load pending curricula (Principal) ─────────────────────────────────────
  const loadPending = useCallback(async () => {
    if (!canReviewCurriculum()) return;
    setPendingLoading(true);
    try {
      const data = await getPendingCurricula();
      setPendingList(Array.isArray(data) ? data : []);
    } catch {
      setPendingList([]);
    } finally {
      setPendingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (canReviewCurriculum()) loadPending();
  }, [loadPending]);

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setActionLoading(true);
    try {
      await submitCurriculum(activeDept, activeSem);
      flash('✅ Curriculum submitted for Principal review!');
      loadWorkflow();
      onWorkflowChange?.();
    } catch (e) {
      flash(e.response?.data?.error || e.response?.data || e.message, true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (dept, sem) => {
    setActionLoading(true);
    try {
      await approveCurriculum(dept, sem, '');
      flash('✅ Curriculum approved successfully.');
      loadPending();
      loadWorkflow();
      onWorkflowChange?.();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectRemarks.trim()) {
      flash('Rejection remarks are required.', true);
      return;
    }
    setActionLoading(true);
    try {
      await rejectCurriculum(rejectTarget.dept, rejectTarget.sem, rejectRemarks);
      flash('Curriculum rejected with remarks.');
      setShowRejectDialog(false);
      setRejectRemarks('');
      loadPending();
      loadWorkflow();
      onWorkflowChange?.();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePublish = async () => {
    setActionLoading(true);
    try {
      await publishCurriculum(activeDept, activeSem);
      flash('🌐 Curriculum published to all faculty and students!');
      setShowPublishConfirm(false);
      loadWorkflow();
      onWorkflowChange?.();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    } finally {
      setActionLoading(false);
    }
  };
  const isHOD = role === 'HOD';
  const isPrincipal = role === 'PRINCIPAL' || role === 'SUPER_ADMIN';

  const currentStatus = workflow?.status || 'NONE';
  const canHODSubmit = canSubmitCurriculum() &&
    (currentStatus === 'DRAFT' || currentStatus === 'REJECTED') &&
    (!['HOD'].includes(role) || myDept?.toUpperCase() === activeDept?.toUpperCase());
  const canHODPublish = canPublishCurriculum() && currentStatus === 'APPROVED' &&
    (!['HOD'].includes(role) || myDept?.toUpperCase() === activeDept?.toUpperCase());

  if (loading) return null;

  return (
    <div style={{ marginBottom: '20px' }}>
          {/* ── Action Messages ───────────────────────────────────────────────── */}
          {actionMsg && (
            <div style={{
              backgroundColor: '#F0FDF4', border: '1px solid #86EFAC',
              borderRadius: '10px', padding: '10px 16px', marginBottom: '12px',
              color: '#15803D', fontSize: '13px', fontWeight: 600,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              {actionMsg}
              <button onClick={() => setActionMsg('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#15803D' }}>✕</button>
            </div>
          )}
          {actionErr && (
            <div style={{
              backgroundColor: '#FEF2F2', border: '1px solid #FECACA',
              borderRadius: '10px', padding: '10px 16px', marginBottom: '12px',
              color: '#DC2626', fontSize: '13px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              ⚠️ {actionErr}
              <button onClick={() => setActionErr('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#DC2626' }}>✕</button>
            </div>
          )}

          {/* ── HOD Workflow Bar ──────────────────────────────────────────────── */}
          {canViewAllCurriculum() && workflow && currentStatus !== 'NONE' && (
            <div style={{
              backgroundColor: '#F8FAFC', border: '1px solid #E5E7EB',
              borderRadius: '12px', padding: '14px 18px', marginBottom: '16px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '13px', color: '#374151' }}>
                  Curriculum Status:
                </span>
                <StatusChip status={currentStatus} />
                {workflow.submittedBy && (
                  <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
                    by {workflow.submittedBy}
                    {workflow.submittedAt ? ` · ${new Date(workflow.submittedAt).toLocaleDateString()}` : ''}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                {canHODSubmit && (
                  <button
                    onClick={handleSubmit}
                    disabled={actionLoading}
                    style={{
                      padding: '8px 18px', borderRadius: '9px', border: 'none',
                      backgroundColor: actionLoading ? '#93C5FD' : '#F97316',
                      color: '#fff', fontWeight: 700, fontSize: '13px',
                      cursor: actionLoading ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', gap: '6px',
                    }}>
                    {actionLoading ? 'Submitting…' : '📤 Submit for Review'}
                  </button>
                )}
                {canHODPublish && (
                  <button
                    onClick={() => setShowPublishConfirm(true)}
                    disabled={actionLoading}
                    style={{
                      padding: '8px 18px', borderRadius: '9px', border: 'none',
                      backgroundColor: '#1D4ED8', color: '#fff',
                      fontWeight: 700, fontSize: '13px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '6px',
                    }}>
                    🌐 Publish to Department
                  </button>
                )}
                {currentStatus === 'PENDING_REVIEW' && canSubmitCurriculum() && (
                  <span style={{ fontSize: '11px', color: '#92400E', fontWeight: 600 }}>
                    ⏳ Awaiting Principal review
                  </span>
                )}
                {currentStatus === 'PUBLISHED' && (
                  <span style={{ fontSize: '11px', color: '#1E40AF', fontWeight: 600 }}>
                    🌐 Visible to all faculty & students
                  </span>
                )}
              </div>
            </div>
          )}

          {/* ── Rejection Remarks (HOD View) ──────────────────────────────────── */}
          {currentStatus === 'REJECTED' && workflow?.principalRemarks && (
            <div style={{
              backgroundColor: '#FEF2F2', border: '1px solid #FECACA',
              borderRadius: '10px', padding: '14px 18px', marginBottom: '16px',
            }}>
              <div style={{ fontWeight: 700, color: '#DC2626', fontSize: '13px', marginBottom: '6px' }}>
                ❌ Rejected by {workflow.reviewedBy || 'Principal'}
                {workflow.reviewedAt ? ` · ${new Date(workflow.reviewedAt).toLocaleDateString()}` : ''}
              </div>
              <div style={{ color: '#991B1B', fontSize: '13px', lineHeight: 1.6 }}>
                <strong>Remarks:</strong> {workflow.principalRemarks}
              </div>
              {canHODSubmit && (
                <div style={{ marginTop: '10px', fontSize: '12px', color: '#6B7280' }}>
                  Please revise the curriculum above and click "Submit for Review" to resubmit.
                </div>
              )}
            </div>
          )}

          {/* ── Principal: Pending Reviews Section ───────────────────────────── */}
          {canReviewCurriculum() && (
            <div style={{
              backgroundColor: '#fff', border: '1px solid #E5E7EB',
              borderRadius: '14px', overflow: 'hidden', marginBottom: '20px',
            }}>
              <div style={{
                backgroundColor: '#0F2744', padding: '14px 20px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>
                  ⏳ Pending Curriculum Reviews
                </div>
                <div style={{
                  backgroundColor: pendingList.length > 0 ? '#EF4444' : '#6B7280',
                  color: '#fff', borderRadius: '12px', padding: '2px 10px',
                  fontSize: '12px', fontWeight: 700,
                }}>
                  {pendingList.length} pending
                </div>
              </div>

              {pendingLoading ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                  Loading pending reviews…
                </div>
              ) : pendingList.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                  ✅ No curricula pending review.
                </div>
              ) : (
                <div style={{ padding: '8px 0' }}>
                  {pendingList.map((item, idx) => (
                    <div key={`${item.department}-${item.semester}`} style={{
                      borderBottom: idx < pendingList.length - 1 ? '1px solid #F3F4F6' : 'none',
                      padding: '14px 20px',
                    }}>
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        flexWrap: 'wrap', gap: '10px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                          <span style={{
                            backgroundColor: '#EDE9FE', color: '#4C1D95',
                            padding: '4px 12px', borderRadius: '20px',
                            fontWeight: 700, fontSize: '12px',
                          }}>{item.department}</span>
                          <span style={{ fontWeight: 700, color: '#1F2937', fontSize: '14px' }}>
                            Semester {item.semester}
                          </span>
                          <StatusChip status={item.status} />
                          {item.submittedBy && (
                            <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
                              Submitted by {item.submittedBy}
                              {item.submittedAt ? ` · ${new Date(item.submittedAt).toLocaleDateString()}` : ''}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <button
                            onClick={() => setExpandedPending(
                              expandedPending === `${item.department}-${item.semester}`
                                ? null
                                : `${item.department}-${item.semester}`
                            )}
                            style={{
                              padding: '6px 14px', borderRadius: '8px',
                              border: '1px solid #E5E7EB', backgroundColor: '#F9FAFB',
                              color: '#374151', fontWeight: 600, fontSize: '12px', cursor: 'pointer',
                            }}>
                            {expandedPending === `${item.department}-${item.semester}` ? '▲ Hide' : '▼ View Details'}
                          </button>
                          <button
                            onClick={() => handleApprove(item.department, item.semester)}
                            disabled={actionLoading}
                            style={{
                              padding: '6px 16px', borderRadius: '8px', border: 'none',
                              backgroundColor: actionLoading ? '#93C5FD' : '#059669',
                              color: '#fff', fontWeight: 700, fontSize: '12px', cursor: 'pointer',
                            }}>
                            ✅ Approve
                          </button>
                          <button
                            onClick={() => {
                              setRejectTarget({ dept: item.department, sem: item.semester });
                              setRejectRemarks('');
                              setShowRejectDialog(true);
                            }}
                            disabled={actionLoading}
                            style={{
                              padding: '6px 16px', borderRadius: '8px',
                              border: '1px solid #FECACA', backgroundColor: '#FEF2F2',
                              color: '#DC2626', fontWeight: 700, fontSize: '12px', cursor: 'pointer',
                            }}>
                            ❌ Reject
                          </button>
                        </div>
                      </div>

                      {/* Expandable subject list */}
                      {expandedPending === `${item.department}-${item.semester}` &&
                        Array.isArray(item.subjects) && item.subjects.length > 0 && (
                          <div style={{
                            marginTop: '12px', border: '1px solid #E5E7EB',
                            borderRadius: '10px', overflow: 'hidden',
                          }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                              <thead>
                                <tr style={{ backgroundColor: '#0F2744' }}>
                                  {['#', 'Code', 'Title', 'Type', 'L', 'T', 'P', 'Credits'].map(h => (
                                    <th key={h} style={{
                                      padding: '8px 10px', color: '#fff', fontWeight: 700,
                                      textAlign: ['L', 'T', 'P', 'Credits', '#'].includes(h) ? 'center' : 'left',
                                      fontSize: '11px',
                                    }}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {item.subjects.map((s, i) => (
                                  <tr key={i} style={{
                                    borderBottom: '1px solid #F3F4F6',
                                    backgroundColor: s.isLab ? '#FFFDF0' : i % 2 === 0 ? '#fff' : '#FAFAFA',
                                  }}>
                                    <td style={{ padding: '8px 10px', textAlign: 'center', color: '#9CA3AF', fontSize: '11px' }}>{i + 1}</td>
                                    <td style={{ padding: '8px 10px', fontFamily: 'monospace', fontWeight: 700, color: '#1D4ED8', fontSize: '11px' }}>
                                      {s.subjectCode}
                                    </td>
                                    <td style={{ padding: '8px 10px', color: '#1F2937' }}>{s.title}</td>
                                    <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                      <span style={{
                                        backgroundColor: '#EDE9FE', color: '#4C1D95',
                                        padding: '1px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 700,
                                      }}>{s.isLab ? 'LAB' : (s.subjectType || 'PC')}</span>
                                    </td>
                                    {[s.lectureHours, s.tutorialHours, s.practicalHours].map((v, j) => (
                                      <td key={j} style={{ padding: '8px 8px', textAlign: 'center', color: v > 0 ? '#1F2937' : '#D1D5DB' }}>{v}</td>
                                    ))}
                                    <td style={{ padding: '8px 8px', textAlign: 'center', fontWeight: 700, color: '#1D4ED8' }}>{s.credits}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Active Curriculum Data (Table View) ──────────────────────────── */}
          {workflow?.subjects?.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h4 style={{ margin: 0, fontSize: '16px', color: '#111827', fontWeight: 700 }}>
                  📂 Current Semester Subjects
                </h4>
                {(!isPrincipal && !isHOD) && <StatusChip status={currentStatus} />}
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid #E5E7EB', borderRadius: '12px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead style={{ backgroundColor: '#F9FAFB' }}>
                    <tr>
                      <th style={{ padding: '12px 16px', textAlign: 'left', borderBottom: '2px solid #E5E7EB', color: '#4B5563' }}>Code</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', borderBottom: '2px solid #E5E7EB', color: '#4B5563' }}>Title</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center', borderBottom: '2px solid #E5E7EB', color: '#4B5563' }}>Type</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center', borderBottom: '2px solid #E5E7EB', color: '#4B5563' }}>L-T-P</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center', borderBottom: '2px solid #E5E7EB', color: '#4B5563' }}>Credits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workflow.subjects.map((s, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F3F4F6' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: '#111827' }}>{s.subjectCode}</td>
                        <td style={{ padding: '12px 16px', color: '#374151' }}>{s.title}</td>
                        <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                          <span style={{ backgroundColor: '#EDE9FE', color: '#4C1D95', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                            {s.isLab ? 'LAB' : (s.subjectType || 'PC')}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'center', color: '#6B7280' }}>{s.lectureHours}-{s.tutorialHours}-{s.practicalHours}</td>
                        <td style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 700, color: '#1D4ED8' }}>{s.credits}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


      {/* ── Reject Dialog ──────────────────────────────────────────────────── */}
      {showRejectDialog && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 3000, backdropFilter: 'blur(3px)',
        }}>
          <div style={{
            backgroundColor: '#fff', borderRadius: '16px',
            width: '480px', maxWidth: '95vw', padding: '28px',
            boxShadow: '0 24px 60px rgba(0,0,0,0.28)',
          }}>
            <h3 style={{ color: '#DC2626', fontWeight: 700, fontSize: '17px', margin: '0 0 8px' }}>
              ❌ Reject Curriculum
            </h3>
            <p style={{ color: '#6B7280', fontSize: '13px', margin: '0 0 18px', lineHeight: 1.6 }}>
              You are rejecting the curriculum for{' '}
              <strong>{rejectTarget?.dept} — Semester {rejectTarget?.sem}</strong>.
              Please provide specific feedback so the HOD can revise and resubmit.
            </p>
            <label style={{
              display: 'block', fontSize: '11px', fontWeight: 700,
              color: '#374151', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px',
            }}>
              Rejection Remarks *
            </label>
            <textarea
              value={rejectRemarks}
              onChange={e => setRejectRemarks(e.target.value)}
              placeholder="Describe what needs to be revised…"
              rows={4}
              style={{
                width: '100%', padding: '10px 12px',
                border: '1.5px solid #FECACA', borderRadius: '8px',
                fontSize: '13px', color: '#1F2937', resize: 'vertical',
                backgroundColor: '#FEF2F2', boxSizing: 'border-box',
                outline: 'none', lineHeight: 1.6,
              }}
            />
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button
                onClick={() => { setShowRejectDialog(false); setRejectRemarks(''); }}
                style={{
                  padding: '9px 18px', borderRadius: '8px', border: '1px solid #E5E7EB',
                  backgroundColor: '#fff', color: '#374151', fontWeight: 700,
                  fontSize: '13px', cursor: 'pointer',
                }}>
                Cancel
              </button>
              <button
                onClick={handleRejectConfirm}
                disabled={actionLoading || !rejectRemarks.trim()}
                style={{
                  padding: '9px 20px', borderRadius: '8px', border: 'none',
                  backgroundColor: !rejectRemarks.trim() ? '#FCA5A5' : '#DC2626',
                  color: '#fff', fontWeight: 700, fontSize: '13px',
                  cursor: !rejectRemarks.trim() ? 'not-allowed' : 'pointer',
                }}>
                {actionLoading ? 'Rejecting…' : '❌ Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Publish Confirmation Dialog ───────────────────────────────────── */}
      {showPublishConfirm && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 3000, backdropFilter: 'blur(3px)',
        }}>
          <div style={{
            backgroundColor: '#fff', borderRadius: '16px',
            width: '440px', maxWidth: '95vw', padding: '28px',
            boxShadow: '0 24px 60px rgba(0,0,0,0.28)',
          }}>
            <h3 style={{ color: '#1D4ED8', fontWeight: 700, fontSize: '17px', margin: '0 0 8px' }}>
              🌐 Publish Curriculum
            </h3>
            <p style={{ color: '#374151', fontSize: '13px', margin: '0 0 18px', lineHeight: 1.6 }}>
              This will make the curriculum for{' '}
              <strong>{activeDept} — Semester {activeSem}</strong> visible to{' '}
              <strong>all faculty and students</strong> in the department.
            </p>
            <div style={{
              backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE',
              borderRadius: '8px', padding: '10px 14px', marginBottom: '20px',
              fontSize: '12px', color: '#1E40AF',
            }}>
              ℹ️ Once published, the curriculum will be locked from further editing until the Principal revokes approval.
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowPublishConfirm(false)}
                style={{
                  padding: '9px 18px', borderRadius: '8px', border: '1px solid #E5E7EB',
                  backgroundColor: '#fff', color: '#374151', fontWeight: 700,
                  fontSize: '13px', cursor: 'pointer',
                }}>
                Cancel
              </button>
              <button
                onClick={handlePublish}
                disabled={actionLoading}
                style={{
                  padding: '9px 20px', borderRadius: '8px', border: 'none',
                  backgroundColor: actionLoading ? '#93C5FD' : '#1D4ED8',
                  color: '#fff', fontWeight: 700, fontSize: '13px',
                  cursor: actionLoading ? 'not-allowed' : 'pointer',
                }}>
                {actionLoading ? 'Publishing…' : '🌐 Yes, Publish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CurriculumWorkflowPanel;
