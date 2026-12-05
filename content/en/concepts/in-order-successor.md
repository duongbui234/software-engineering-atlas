---
title: "In-order Successor"
description: "The node that comes right after a given node in the in-order sequence of a binary search tree, that is, the next larger value."
tags: ["algorithms", "tree", "binary-search-tree"]
type: note
region: Algorithms Region
lang: en
---

The **in-order successor** of a node is the node that comes right after it when a [[en/concepts/binary-search-tree|binary search tree]] is read in [[en/concepts/in-order-traversal|in-order]], that is, the node with the next larger value. If the node has a right subtree, the successor is the leftmost node of that subtree: one step right, then left until there is no further left child. The node found this way has no left child, because that left child would sit between the two nodes.

Without a right subtree, the successor is the nearest ancestor whose left subtree contains the node. Its mirror image is the **in-order predecessor**: the rightmost node of the left subtree.

I use it to delete a node with two children: put the successor in the deleted node's place and it is still larger than every node on the left and smaller than every remaining node on the right, and detaching it from its old spot is just the no-child or one-child case.

Read more in [[en/problems/delete-node-in-a-bst|Delete Node in a BST]] and [[en/posts/2026-11-25-neetcode-binary-search-tree|station 4: Binary Search Trees]].
