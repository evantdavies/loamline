/**
 * Estimates the room clock (the host's clock) from ping/pong samples.
 *
 * `offset` is roomTime - localTime. Each pong gives offset = hostTime + rtt/2 - receiveTime; that is
 * exact when the two legs take equal time, and the error is bounded by half the RTT. We keep the
 * last CLOCK_SAMPLES samples (one per second, plus a burst after a host change) and average the
 * offsets of the CLOCK_BEST lowest-round-trip ones: low RTT means little queueing/jitter, and
 * averaging a few cancels some of the remaining up/down asymmetry. The window lets the estimate
 * follow slow drift between devices.
 *
 * On a host change the samples are cleared but the offset is kept: the new host continues the old
 * host's room clock (it froze its own estimate of it when it took over), so the old offset stays
 * approximately right until fresh samples arrive.
 */
export const CLOCK_SAMPLES = 32;
/** How many of the lowest-RTT samples are averaged. */
export const CLOCK_BEST = 4;
/** Samples with a longer round trip than this are discarded. */
export const MAX_CLOCK_RTT_MS = 5000;

export class ClockSync {
  public offset = 0;
  /** Latest round trip, ms (-1 until measured). */
  public rtt = -1;
  public sampleCount = 0;
  private samples: { rtt: number; offset: number }[] = [];

  /** Forget samples. The offset is kept unless a new one is given. */
  public reset(offset?: number): void {
    this.samples = [];
    this.sampleCount = 0;
    this.rtt = -1;
    if (offset !== undefined) this.offset = offset;
  }

  /** Returns true when the sample was accepted. */
  public add(sentLocal: number, hostRoomTime: number, receivedLocal: number): boolean {
    const rtt = receivedLocal - sentLocal;
    if (!(rtt >= 0 && rtt <= MAX_CLOCK_RTT_MS) || !Number.isFinite(hostRoomTime)) return false;
    const offset = hostRoomTime + rtt / 2 - receivedLocal;
    this.samples.push({ rtt, offset });
    if (this.samples.length > CLOCK_SAMPLES) this.samples.shift();
    this.sampleCount++;
    this.rtt = rtt;
    const best = [...this.samples].sort((a, b) => a.rtt - b.rtt).slice(0, CLOCK_BEST);
    this.offset = best.reduce((sum, s) => sum + s.offset, 0) / best.length;
    return true;
  }
}
