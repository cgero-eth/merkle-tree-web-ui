import { IMerkleTreeLeafProcessed, IMerkleTreeNode } from '@/types';
import { CopyButton } from './copyButton';
import { X } from 'lucide-react';

export const NodeModal: React.FC<{
    node: IMerkleTreeNode | IMerkleTreeLeafProcessed | null;
    onClose: () => void;
    merkleRoot?: string;
}> = ({ node, onClose, merkleRoot }) => {
    if (!node) return null;

    const isProcessedLeaf = 'proof' in node;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center p-6 border-b border-gray-700">
                    <h3 className="text-lg font-semibold text-white">
                        {isProcessedLeaf ? 'Leaf Node Details' : 'Tree Node Details'}
                    </h3>
                    <button
                        onClick={onClose}
                        className="cursor-pointer text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    {isProcessedLeaf ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Address</label>
                                <div className="flex items-center justify-between bg-gray-900 p-3 rounded">
                                    <code className="text-sm text-green-400 break-all">{node.address}</code>
                                    <CopyButton text={node.address} label="address" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Amount</label>
                                <div className="flex items-center justify-between bg-gray-900 p-3 rounded">
                                    <code className="text-sm text-blue-400">{node.amount}</code>
                                    <CopyButton text={node.amount} label="amount" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Leaf Hash</label>
                                <div className="flex items-center justify-between bg-gray-900 p-3 rounded">
                                    <code className="text-sm text-yellow-400 break-all">{node.hash}</code>
                                    <CopyButton text={node.hash} label="hash" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Merkle Proof</label>
                                <div className="bg-gray-900 p-3 rounded space-y-2">
                                    {node.proof.length > 0 ? (
                                        <>
                                            {node.proof.map((proof, index) => (
                                                <div key={index} className="flex items-center justify-between">
                                                    <code className="text-sm text-purple-400 break-all">{proof}</code>
                                                    <CopyButton text={proof} label={`proof ${index + 1}`} />
                                                </div>
                                            ))}
                                            <div className="mt-3 pt-3 border-t border-gray-700">
                                                <CopyButton
                                                    text={JSON.stringify(node.proof, null, 2)}
                                                    label="all proofs (JSON)"
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <span className="text-gray-500 text-sm">
                                            No proof needed (single leaf or root)
                                        </span>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Node Hash</label>
                            <div className="flex items-center justify-between bg-gray-900 p-3 rounded">
                                <code className="text-sm text-yellow-400 break-all">{node.hash}</code>
                                <CopyButton text={node.hash} label="hash" />
                            </div>
                            <div className="mt-2 text-sm text-gray-500">
                                Level: {node.level} | Index: {node.index} | Type: {node.isLeaf ? 'Leaf' : 'Internal'}
                            </div>
                        </div>
                    )}

                    {merkleRoot && (
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Merkle Root</label>
                            <div className="flex items-center justify-between bg-gray-900 p-3 rounded">
                                <code className="text-sm text-red-400 break-all">{merkleRoot}</code>
                                <CopyButton text={merkleRoot} label="merkle root" />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
