'use client';

import React, { useState, useCallback } from 'react';
import { MerkleTree } from 'merkletreejs';
import { GitBranch, List, Edit3 } from 'lucide-react';
import { IMerkleTreeLeaf, IMerkleTreeLeafProcessed, IMerkleTreeNode } from '@/types';
import { merkleUtils } from '@/utils/merkleUtils';
import { FileUploader } from './fileUploader';
import { CopyButton } from './copyButton';
import { NodeModal } from './nodeModal';
import { ListView } from './listView';
import { TreeView } from './treeView';

export const MerkleTreeBuilder: React.FC = () => {
    const [rawData, setRawData] = useState<IMerkleTreeLeaf[]>([]);
    const [processedLeaves, setProcessedLeaves] = useState<IMerkleTreeLeafProcessed[]>([]);
    const [merkleTree, setMerkleTree] = useState<MerkleTree | null>(null);

    const [viewMode, setViewMode] = useState<'list' | 'tree'>('list');
    const [selectedNode, setSelectedNode] = useState<IMerkleTreeNode | IMerkleTreeLeafProcessed | null>(null);

    const [error, setError] = useState<string | null>(null);

    const handleDataLoad = useCallback((data: IMerkleTreeLeaf[]) => {
        setError(null);
        setRawData(data);
        setProcessedLeaves([]);
        setMerkleTree(null);
        setSelectedNode(null);
    }, []);

    const processMerkleTree = useCallback(() => {
        try {
            setError(null);
            const tree = merkleUtils.generateMerkleTree(rawData);

            const processed: IMerkleTreeLeafProcessed[] = rawData.map((leaf, index) => ({
                ...leaf,
                hash: merkleUtils.createLeaf(leaf),
                proof: merkleUtils.generateMerkleProof(tree, leaf),
                index,
            }));

            setMerkleTree(tree);
            setProcessedLeaves(processed);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to process merkle tree');
        }
    }, [rawData]);

    const resetInput = useCallback(() => {
        setRawData([]);
        setProcessedLeaves([]);
        setMerkleTree(null);
        setError(null);
        setSelectedNode(null);
    }, []);

    const handleNodeClick = useCallback((node: IMerkleTreeNode | IMerkleTreeLeafProcessed) => {
        setSelectedNode(node);
    }, []);

    const merkleRoot = merkleTree?.getHexRoot();

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    <header className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2">Merkle Tree Builder</h1>
                        <p className="text-gray-400">Build and visualize Merkle trees from address and amount data</p>
                        {merkleRoot && (
                            <div className="mt-4 p-4 bg-gray-800 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <span className="text-sm text-gray-400">Merkle Root: </span>
                                        <code className="text-red-400 text-sm break-all">{merkleRoot}</code>
                                    </div>
                                    <CopyButton text={merkleRoot} label="merkle root" />
                                </div>
                            </div>
                        )}
                    </header>

                    {merkleTree == null ? (
                        <div className="max-w-2xl mx-auto">
                            <div className="bg-gray-800 rounded-lg p-6">
                                <h2 className="text-xl font-semibold mb-4">Load Data</h2>
                                <FileUploader onDataLoad={handleDataLoad} error={error} disabled={false} />

                                {rawData.length > 0 && (
                                    <div className="mt-6 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-green-400">✓ {rawData.length} entries loaded</span>
                                            <button
                                                onClick={resetInput}
                                                className="cursor-pointer text-gray-400 hover:text-white text-sm transition-colors"
                                            >
                                                Clear
                                            </button>
                                        </div>
                                        <button
                                            onClick={processMerkleTree}
                                            className="cursor-pointer w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                        >
                                            Build Merkle Tree
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="flex items-center space-x-4">
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`cursor-pointer flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            viewMode === 'list'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                        }`}
                                    >
                                        <List className="h-4 w-4" />
                                        <span>List View</span>
                                    </button>
                                    <button
                                        onClick={() => setViewMode('tree')}
                                        className={`cursor-pointer flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            viewMode === 'tree'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                        }`}
                                    >
                                        <GitBranch className="h-4 w-4" />
                                        <span>Tree View</span>
                                    </button>
                                </div>

                                <button
                                    onClick={resetInput}
                                    className="cursor-pointer flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm font-medium transition-colors"
                                >
                                    <Edit3 className="h-4 w-4" />
                                    <span>Change Input</span>
                                </button>
                            </div>

                            <div className="bg-gray-800 rounded-lg p-6">
                                {viewMode === 'list' ? (
                                    <ListView leaves={processedLeaves} onNodeClick={handleNodeClick} />
                                ) : (
                                    merkleTree && <TreeView tree={merkleTree} onNodeClick={handleNodeClick} />
                                )}
                            </div>
                        </div>
                    )}

                    <NodeModal node={selectedNode} onClose={() => setSelectedNode(null)} merkleRoot={merkleRoot} />
                </div>
            </div>
        </div>
    );
};
