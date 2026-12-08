// Shapes a lean Booking (with populated user) for the therapist dashboard.
// Only the client's first name (or email) is exposed.
export function clientLabel(user) {
  if (!user) return "Member";
  const first = (user.name || "").trim().split(/\s+/)[0];
  return first || user.email || "Member";
}

/** `viewerId`: the therapist asking. After a switch, notes by the previous therapist stay private. */
export function serializeBooking(b, viewerId) {
  return {
    id: String(b._id),
    client: clientLabel(b.user),
    planName: b.planName,
    status: b.status,
    sessionsTotal: b.sessionsTotal || 0,
    sessionsUsed: b.sessionsUsed || 0,
    createdAt: b.createdAt,
    notes: (b.sessionNotes || [])
      .filter((n) => !n.therapist || !viewerId || String(n.therapist) === String(viewerId))
      .map((n) => ({
        id: String(n._id),
        sessionDate: n.sessionDate || n.createdAt,
        summary: n.summary || "",
        homework: n.homework || "",
        homeworkStatus: n.homeworkStatus || null,
        createdAt: n.createdAt,
      }))
      .sort((a, z) => new Date(z.sessionDate) - new Date(a.sessionDate)),
  };
}
