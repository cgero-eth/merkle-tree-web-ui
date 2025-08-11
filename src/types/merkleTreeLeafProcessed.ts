import { Hex } from 'viem';
import { IMerkleTreeLeaf } from './merkleTreeLeaf';

export interface IMerkleTreeLeafProcessed extends IMerkleTreeLeaf {
    hash: Hex;
    proof: Hex[];
    index: number;
}
