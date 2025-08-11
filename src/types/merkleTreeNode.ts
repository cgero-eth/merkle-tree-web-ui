import { IMerkleTreeLeafProcessed } from './merkleTreeLeafProcessed';

export interface IMerkleTreeNode {
    hash: string;
    level: number;
    index: number;
    isLeaf: boolean;
    leafData?: IMerkleTreeLeafProcessed;
    children?: IMerkleTreeNode[];
}
