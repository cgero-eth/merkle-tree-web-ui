import { IMerkleTreeLeaf } from '@/types';
import MerkleTree from 'merkletreejs';
import { encodePacked, Hex, keccak256 } from 'viem';

class MerkleUtils {
    createLeaf = (leaf: IMerkleTreeLeaf): Hex => {
        const { address, amount } = leaf;

        const packed = encodePacked(['address', 'uint256'], [address as Hex, BigInt(amount)]);
        const leafHash = keccak256(packed);

        return leafHash;
    };

    generateMerkleTree = (leaves: IMerkleTreeLeaf[]): MerkleTree => {
        const tree = new MerkleTree(leaves.map(this.createLeaf), keccak256, { sortPairs: true });
        return tree;
    };

    generateMerkleProof = (tree: MerkleTree, target: IMerkleTreeLeaf): Hex[] => {
        const leaf = this.createLeaf(target);
        return tree.getHexProof(leaf) as Hex[];
    };
}

export const merkleUtils = new MerkleUtils();
