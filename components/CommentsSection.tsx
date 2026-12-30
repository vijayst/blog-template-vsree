"use client";

import { blogPath } from "@/lib/blog-path";
import { useState, useEffect, useRef } from "react";
import { Comment } from "@/types";
import { md } from "./md";

interface CommentItemProps {
  comment: Comment;
  onReply: (parentCommentId: string) => void;
  depth?: number;
}

function CommentItem({ comment, onReply, depth = 0 }: CommentItemProps) {
  const [isExpanded, setIsExpanded] = useState(depth < 2);
  const [formattedDate, setFormattedDate] = useState<string>('');
  const hasReplies = comment.replies && comment.replies.length > 0;

  useEffect(() => {
    let date: Date;
    
    if (typeof comment.timestamp === 'string') {
      // Try to parse the date string
      const parsedDate = new Date(comment.timestamp);
      date = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
    } else if (comment.timestamp instanceof Date) {
      date = comment.timestamp;
    } else if (comment.timestamp && typeof comment.timestamp === 'object') {
      // Handle Firestore Timestamp format
      const ts = comment.timestamp as any;
      if (ts._seconds) {
        date = new Date(ts._seconds * 1000);
      } else {
        date = new Date();
      }
    } else {
      date = new Date();
    }
    
    setFormattedDate(date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }));
  }, [comment.timestamp]);

  const displayName = comment.commenterName || "Anonymous";

  return (
    <div className={`mb-4 ${depth > 0 ? 'ml-8 border-l-2 border-brand/15 pl-4' : ''}`}>
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-ink">{displayName}</span>
            {comment.fromAdmin && (
              <span className="rounded-full bg-brand-tint px-2 py-1 text-xs font-medium text-brand-dark">
                Admin
              </span>
            )}
            {comment.editedByAdmin && (
              <span className="rounded-full bg-[#fff6c1] px-2 py-1 text-xs font-medium text-amber-800">
                Edited
              </span>
            )}
          </div>
          <span className="text-sm text-slate-500">{formattedDate}</span>
        </div>
        <div
          className="message mb-3 max-w-none p-0 text-slate-700"
          style={{ margin: 0, fontSize: "0.95rem" }}
          dangerouslySetInnerHTML={{ __html: md.render(comment.text) }}
        />
        <button
          onClick={() => onReply(comment.id)}
          className="text-sm font-semibold text-brand transition-colors hover:text-brand-dark"
        >
          Reply
        </button>
      </div>
      
      {hasReplies && (
        <div className="mt-2">
          {isExpanded ? (
            <>
              {comment.replies!.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  onReply={onReply}
                  depth={depth + 1}
                />
              ))}
              {depth >= 2 && (
                <button
                  onClick={() => setIsExpanded(false)}
                  className="mt-2 text-sm text-slate-500 hover:text-ink"
                >
                  Show less
                </button>
              )}
            </>
          ) : (
            <button
              onClick={() => setIsExpanded(true)}
              className="text-sm text-slate-500 hover:text-ink"
            >
              {comment.replies!.length} {comment.replies!.length === 1 ? 'reply' : 'replies'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface CommentsSectionProps {
  postId: string;
}

export function CommentsSection({ postId }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [commenterName, setCommenterName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [recaptchaError, setRecaptchaError] = useState<string | null>(null);
  
  const recaptchaWidgetId = useRef<string | null>(null);
  const recaptchaTokenRef = useRef<string | null>(null);

  // Sync token ref with state
  useEffect(() => {
    recaptchaTokenRef.current = recaptchaToken;
  }, [recaptchaToken]);

  // Fetch comments on mount
  useEffect(() => {
    fetchComments();
  }, [postId]);

  // Initialize reCAPTCHA v3
  useEffect(() => {
    let mounted = true;
    
    const initRecaptcha = () => {
      if (!mounted) return;
      
      if (typeof window !== 'undefined' && 
          window.grecaptcha && 
          process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
        // reCAPTCHA v3 is ready, no explicit widget initialization needed
        // We'll execute it when user tries to submit
      }
    };

    // Wait for reCAPTCHA script to be loaded
    if (typeof window !== 'undefined') {
      if (window.grecaptcha) {
        // Script already loaded
        const timer = setTimeout(initRecaptcha, 100);
        return () => {
          mounted = false;
          clearTimeout(timer);
        };
      } else {
        // Wait for script to load
        const checkRecaptcha = setInterval(() => {
          if (window.grecaptcha) {
            clearInterval(checkRecaptcha);
            initRecaptcha();
          }
        }, 100);

        const timeout = setTimeout(() => {
          clearInterval(checkRecaptcha);
          if (mounted) {
            setRecaptchaError('reCAPTCHA failed to load. Please refresh the page.');
          }
        }, 5000); // 5 second timeout

        return () => {
          mounted = false;
          clearInterval(checkRecaptcha);
          clearTimeout(timeout);
        };
      }
    }

    return () => {
      mounted = false;
    };
  }, []);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await fetch(blogPath(`/api/posts/${postId}/comments`));
      
      if (response.status === 429) {
        setError('Rate limit exceeded. Please try again later.');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }

      const data = await response.json();
      setComments(data.comments || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!commentText.trim()) {
      setRecaptchaError('Please enter a comment.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setRecaptchaError(null);

    // Execute reCAPTCHA v3 and get token
    if (typeof window !== 'undefined' && 
        window.grecaptcha && 
        process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
      
      try {
        const token = await window.grecaptcha.execute(
          process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
          { action: 'submit_comment' }
        );
        
        // Submit with reCAPTCHA token
        submitComment(token);
      } catch (error) {
        setRecaptchaError('Failed to execute reCAPTCHA. Please try again.');
        setSubmitting(false);
      }
    } else {
      setRecaptchaError('reCAPTCHA not initialized. Please refresh the page.');
      setSubmitting(false);
    }
  };

  const submitComment = async (token: string) => {

    try {
      const response = await fetch(blogPath(`/api/posts/${postId}/comments`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: commentText,
          commenterName: commenterName.trim() || undefined,
          recaptchaToken: token,
          parentCommentId: replyingTo,
        }),
      });

      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Maximum 10 requests per day.');
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to post comment');
      }

      const data = await response.json();
      
      // Add the new comment to the list
      if (replyingTo) {
        const addReplyToComment = (comments: Comment[]): Comment[] => {
          return comments.map((comment) => {
            if (comment.id === replyingTo) {
              return {
                ...comment,
                replies: [...(comment.replies || []), data.comment],
              };
            }
            if (comment.replies && comment.replies.length > 0) {
              return {
                ...comment,
                replies: addReplyToComment(comment.replies),
              };
            }
            return comment;
          });
        };
        setComments(addReplyToComment(comments));
      } else {
        setComments([...comments, data.comment]);
      }

      // Reset form
      setCommentText('');
      setCommenterName('');
      setReplyingTo(null);
      setRecaptchaToken(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelReply = () => {
    setReplyingTo(null);
    setCommentText('');
  };

  if (loading) {
    return (
      <div className="mx-auto mt-8 w-full max-w-3xl px-4 sm:px-6">
        <div className="animate-pulse">
          <div className="mb-4 h-6 w-1/4 rounded-full bg-brand-tint"></div>
          <div className="space-y-4">
            <div className="h-20 rounded-2xl bg-white"></div>
            <div className="h-20 rounded-2xl bg-white"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-8 w-full max-w-3xl px-4 sm:px-6">
      <div className="rounded-3xl border border-stone-200 bg-white px-5 py-8 shadow-sm sm:px-8">
        <h2 className="mb-6 font-display text-2xl font-extrabold tracking-tight text-ink">
          Comments ({comments.length})
        </h2>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {error}
          </div>
        )}

        {recaptchaError && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
            {recaptchaError}
          </div>
        )}

        {/* Comment Form */}
        <form onSubmit={handleSubmitComment} className="mb-8">
          {replyingTo && (
            <div className="mb-4 flex items-center justify-between rounded-xl bg-brand-tint p-3">
              <span className="text-sm text-brand-dark">
                Replying to a comment
              </span>
              <button
                type="button"
                onClick={handleCancelReply}
                className="text-sm font-semibold text-brand hover:text-brand-dark"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="commenterName" className="mb-2 block text-sm font-medium text-slate-700">
              Name (optional)
            </label>
            <input
              type="text"
              id="commenterName"
              value={commenterName}
              onChange={(e) => setCommenterName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-paper px-4 py-2 transition-all focus:border-transparent focus:ring-2 focus:ring-brand/30"
              placeholder="Your name"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="commentText" className="mb-2 block text-sm font-medium text-slate-700">
              Comment <span className="text-slate-400">(Markdown supported)</span>
            </label>
            <textarea
              id="commentText"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={4}
              required
              className="w-full resize-none rounded-xl border border-slate-200 bg-paper px-4 py-2 transition-all focus:border-transparent focus:ring-2 focus:ring-brand/30"
              placeholder="Write your comment..."
            />
          </div>

          {/* reCAPTCHA v3 is invisible, executed on submit */}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-brand px-6 py-2 font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>

        {/* Comments List */}
        {comments.length === 0 ? (
          <div className="py-8 text-center text-slate-500">
            No comments yet. Be the first to comment!
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                onReply={setReplyingTo}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}