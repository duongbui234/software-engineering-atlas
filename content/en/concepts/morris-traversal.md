---
title: "Morris Traversal"
description: "Traverse a binary tree without a stack: temporarily link the last node of the left subtree back to the current node to get a way back, then remove the link on the way through."
tags: ["algorithms", "tree"]
type: note
region: Algorithms Region
lang: en
---

**Morris traversal** (Joseph M. Morris, 1979) visits every node of a [[en/concepts/binary-tree|binary tree]] with O(1) auxiliary space. Recursion and a [[en/concepts/stack|stack]] spend O(h) only to remember the way back to the parent after the left subtree is done. Morris takes that way back from the tree itself: the rightmost node of the left subtree (the predecessor in [[en/concepts/in-order-traversal|in-order]]) always has an empty `right` pointer, so I point it temporarily at the current node. This thread is laid on the first visit to the node and removed on the second, so the tree is back as it was when the walk ends. Total time is still O(n).

Recording the node when the thread is removed gives in-order; recording it when the thread is laid gives [[en/concepts/pre-order-traversal|pre-order]]. For [[en/concepts/post-order-traversal|post-order]], run the mirrored version (left and right swap roles) and reverse the sequence. The price is that the tree changes while the walk runs: it cannot be used while another thread reads the tree, and it must not exit midway.

Read more in [[en/problems/binary-tree-inorder-traversal|Binary Tree Inorder Traversal]], [[en/problems/binary-tree-preorder-traversal|Binary Tree Preorder Traversal]], [[en/problems/binary-tree-postorder-traversal|Binary Tree Postorder Traversal]] and [[en/problems/validate-binary-search-tree|Validate Binary Search Tree]], on [[en/posts/2026-11-25-neetcode-tree-recursion|station 3: Tree Recursion]].
