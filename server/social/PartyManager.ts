// ============================================================================
// AETHERIA: SHATTERED SPIRE — 1–6 PLAYER FELLOWSHIP & PARTY MANAGER
// ============================================================================

import { Party, PartyMember } from '../../shared/types/mmo';
import { randomUUID } from 'crypto';

export class PartyManager {
  private static instance: PartyManager | null = null;
  public parties: Map<string, Party> = new Map();
  public charToParty: Map<string, string> = new Map();

  public static getInstance(): PartyManager {
    if (!PartyManager.instance) PartyManager.instance = new PartyManager();
    return PartyManager.instance;
  }

  public createParty(leader: PartyMember): Party {
    // If already in party, leave first
    this.leaveParty(leader.charId);

    const id = randomUUID();
    leader.isLeader = true;
    const party: Party = {
      id,
      leaderId: leader.charId,
      members: [leader]
    };

    this.parties.set(id, party);
    this.charToParty.set(leader.charId, id);
    return party;
  }

  public joinParty(partyId: string, member: PartyMember): boolean {
    const party = this.parties.get(partyId);
    if (!party || party.members.length >= 6) return false;

    this.leaveParty(member.charId);
    member.isLeader = false;
    party.members.push(member);
    this.charToParty.set(member.charId, partyId);
    return true;
  }

  public leaveParty(charId: string) {
    const partyId = this.charToParty.get(charId);
    if (!partyId) return;

    const party = this.parties.get(partyId);
    if (party) {
      party.members = party.members.filter(m => m.charId !== charId);
      if (party.members.length === 0) {
        this.parties.delete(partyId);
      } else if (party.leaderId === charId) {
        // Elect new leader
        party.leaderId = party.members[0].charId;
        party.members[0].isLeader = true;
      }
    }
    this.charToParty.delete(charId);
  }

  public dropRallyBeacon(charId: string, x: number, y: number, realmId: string): boolean {
    const partyId = this.charToParty.get(charId);
    if (!partyId) return false;
    const party = this.parties.get(partyId);
    if (!party) return false;

    party.rallyBeacon = {
      x,
      y,
      realmId,
      placedBy: charId,
      expiresAt: Date.now() + 45000 // 45 seconds
    };
    return true;
  }

  public getParty(partyId: string): Party | undefined {
    return this.parties.get(partyId);
  }

  public getPartyByChar(charId: string): Party | undefined {
    const partyId = this.charToParty.get(charId);
    return partyId ? this.parties.get(partyId) : undefined;
  }
}
