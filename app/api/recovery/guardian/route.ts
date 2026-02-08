/**
 * GET /api/recovery/guardian?address=0x...
 * 
 * Fetches recovery requests for a specific guardian
 * 
 * Returns all pending and historical recovery requests where the 
 * provided address is listed as a guardian
 */

import { NextRequest, NextResponse } from 'next/server';
import { getRecoveryExecutor } from '@/lib/services/recoveryExecutor';
import { ethers } from 'ethers';

interface RecoveryRequestForGuardian {
  recoveryId: string;
  oldENSName: string;
  newWalletAddress: string;
  initiatedAt: string;
  threshold: number;
  currentApprovals: number;
  guardians: string[];
  status: 'pending' | 'approved' | 'rejected' | 'executed';
  hasApproved?: boolean;
  urgency?: 'high' | 'normal';
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const guardianAddress = searchParams.get('address');

    console.log('[Guardian API] Fetching requests for guardian:', guardianAddress);

    // Validate input
    if (!guardianAddress) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameter: address' },
        { status: 400 }
      );
    }

    // Validate address format
    if (!ethers.isAddress(guardianAddress)) {
      return NextResponse.json(
        { success: false, error: 'Invalid guardian address format' },
        { status: 400 }
      );
    }

    const executor = getRecoveryExecutor();
    
    // Get all recovery requests
    const allRecoveries = await executor.getAllRecoveries();
    console.log('[Guardian API] Total recoveries found:', allRecoveries.length);

    // Filter for recoveries where this address is a guardian
    const guardianRecoveries: RecoveryRequestForGuardian[] = [];
    const normalizedGuardianAddress = guardianAddress.toLowerCase();

    for (const recovery of allRecoveries) {
      // Check if this address is in the guardians list
      const guardians = recovery.guardians || [];
      const isGuardian = guardians.some(
        (g: string) => g.toLowerCase() === normalizedGuardianAddress
      );

      if (!isGuardian) {
        continue;
      }

      // Check if this guardian has already approved
      const approvals = recovery.approvals || [];
      const hasApproved = approvals.some(
        (a: string) => a.toLowerCase() === normalizedGuardianAddress
      );

      // Determine status
      let status: 'pending' | 'approved' | 'rejected' | 'executed' = 'pending';
      const recoveryStatus = recovery.status.toUpperCase();
      if (recoveryStatus === 'EXECUTED' || recoveryStatus === 'COMPLETED') {
        status = 'executed';
      } else if (recoveryStatus === 'APPROVED') {
        status = 'approved';
      } else if (recoveryStatus === 'REJECTED' || recoveryStatus === 'FAILED') {
        status = 'rejected';
      }

      // Calculate urgency (requests older than 24 hours are high priority)
      const initiatedTime = recovery.createdAt instanceof Date 
        ? recovery.createdAt.getTime() 
        : (typeof recovery.createdAt === 'number' ? recovery.createdAt : Date.now());
      const hoursSinceInitiated = (Date.now() - initiatedTime) / (1000 * 60 * 60);
      const urgency = hoursSinceInitiated > 24 ? 'high' : 'normal';

      guardianRecoveries.push({
        recoveryId: recovery.requestId || recovery.id || '',
        oldENSName: recovery.ensName || '',
        newWalletAddress: recovery.newOwner || recovery.newWalletAddress || '',
        initiatedAt: new Date(initiatedTime).toISOString(),
        threshold: recovery.threshold || 0,
        currentApprovals: approvals.length,
        guardians: guardians,
        status,
        hasApproved,
        urgency
      });
    }

    console.log('[Guardian API] Filtered recoveries for this guardian:', guardianRecoveries.length);

    return NextResponse.json({
      success: true,
      recoveries: guardianRecoveries,
      count: guardianRecoveries.length
    });

  } catch (error: any) {
    console.error('[Guardian API] Error fetching guardian recoveries:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to fetch recovery requests',
        recoveries: []
      },
      { status: 500 }
    );
  }
}
