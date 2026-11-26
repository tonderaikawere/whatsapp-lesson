'use client';

import React, { useRef, useEffect, useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Snackbar,
  Alert,
  LinearProgress,
  Radio,
} from '@mui/material';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import DoneIcon from '@mui/icons-material/Done';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LockIcon from '@mui/icons-material/Lock';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddReactionOutlinedIcon from '@mui/icons-material/AddReactionOutlined';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import ReplyIcon from '@mui/icons-material/Reply';
import DescriptionIcon from '@mui/icons-material/Description';
import DownloadIcon from '@mui/icons-material/Download';
import PersonIcon from '@mui/icons-material/Person';
import { Message } from '../../types/chat';
import { useColorMode } from '../ThemeRegistry';
import { formatWhatsAppText } from '../../utils/textFormatter';

interface MessageListProps {
  messages: Message[];
  isTyping: boolean;
  onReact: (messageId: string, emoji: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onReplyMessage: (message: Message) => void;
  onVotePoll: (messageId: string, optionId: string) => void;
}

export default function MessageList({
  messages,
  isTyping,
  onReact,
  onDeleteMessage,
  onReplyMessage,
  onVotePoll,
}: MessageListProps) {
  const { mode } = useColorMode();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [activeMenuMsg, setActiveMenuMsg] = useState<Message | null>(null);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);

  const [reactionMsgId, setReactionMsgId] = useState<string | null>(null);
  const [reactionAnchorEl, setReactionAnchorEl] = useState<null | HTMLElement>(null);

  const [copySnackbarOpen, setCopySnackbarOpen] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const toggleVoicePlayback = (id: string) => {
    if (playingVoiceId === id) {
      setPlayingVoiceId(null);
    } else {
      setPlayingVoiceId(id);
      // Auto pause after 5 seconds to simulate playback finish
      setTimeout(() => {
        setPlayingVoiceId((curr) => (curr === id ? null : curr));
      }, 5000);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const quickReactions = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

  const handleCopyText = (text: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopySnackbarOpen(true);
    }
  };

  return (
    <Box
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        p: { xs: 1.5, sm: 2.5 },
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        position: 'relative',
        bgcolor: mode === 'light' ? '#efeae2' : '#0b141a',
        backgroundImage:
          mode === 'light'
            ? 'radial-gradient(circle, rgba(0,0,0,0.04) 1px, transparent 1px)'
            : 'radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* End-to-End Encryption Banner */}
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 0.5 }}>
        <Box
          sx={{
            bgcolor: mode === 'light' ? '#ffeecd' : '#182229',
            color: mode === 'light' ? '#54656f' : '#8696a0',
            borderRadius: 2,
            px: 2,
            py: 0.8,
            maxWidth: 500,
            textAlign: 'center',
            boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <LockIcon sx={{ fontSize: 13, color: '#f5a623' }} />
          <Typography variant="caption" sx={{ fontSize: '0.72rem', lineHeight: 1.4 }}>
            🔒 Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.
          </Typography>
        </Box>
      </Box>

      {/* Date Divider */}
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 0.5 }}>
        <Box
          sx={{
            bgcolor: mode === 'light' ? '#ffffff' : '#182229',
            color: mode === 'light' ? '#54656f' : '#8696a0',
            borderRadius: 1.5,
            px: 1.5,
            py: 0.4,
            boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)',
          }}
        >
          <Typography variant="caption" sx={{ fontSize: '0.72rem', fontWeight: 600 }}>
            TODAY
          </Typography>
        </Box>
      </Box>

      {/* Empty State: No messages here */}
      {messages.length === 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            my: 'auto',
            py: 6,
            textAlign: 'center',
            color: 'text.secondary',
          }}
        >
          <Box
            sx={{
              bgcolor: mode === 'light' ? '#ffffff' : '#202c33',
              p: 3,
              borderRadius: 3,
              maxWidth: 360,
              boxShadow: '0 1px 2px rgba(11,20,26,0.12)',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: mode === 'light' ? '#111b21' : '#e9edef', mb: 0.5 }}>
              No messages here
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem', lineHeight: 1.4 }}>
              Send a message or select an attachment below to start chatting!
            </Typography>
          </Box>
        </Box>
      )}

      {/* Messages */}
      {messages.map((msg) => {
        const isOut = msg.isOutgoing;

        return (
          <Box
            key={msg.id}
            sx={{
              display: 'flex',
              justifyContent: isOut ? 'flex-end' : 'flex-start',
              position: 'relative',
              width: '100%',
              '&:hover .msg-actions': { opacity: 1 },
            }}
          >
            <Box
              sx={{
                maxWidth: { xs: '88%', sm: '75%', md: '65%' },
                bgcolor: isOut
                  ? mode === 'light'
                    ? '#d9fdd3'
                    : '#005c4b'
                  : mode === 'light'
                  ? '#ffffff'
                  : '#202c33',
                color: mode === 'light' ? '#111b21' : '#e9edef',
                p: '6px 9px 8px 9px',
                borderRadius: '8px',
                borderTopRightRadius: isOut ? 0 : 8,
                borderTopLeftRadius: !isOut ? 0 : 8,
                boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)',
                position: 'relative',
                wordBreak: 'break-word',
              }}
            >
              {/* Message Sender name if in group */}
              {!isOut && msg.senderName && (
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: '#00a884',
                    display: 'block',
                    mb: 0.3,
                    fontSize: '0.78rem',
                  }}
                >
                  {msg.senderName}
                </Typography>
              )}

              {/* Quoted Reply if present */}
              {msg.replyTo && (
                <Box
                  sx={{
                    bgcolor: mode === 'light' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)',
                    borderLeft: '4px solid #00a884',
                    p: 0.8,
                    borderRadius: 1,
                    mb: 0.8,
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#00a884', display: 'block' }}>
                    {msg.replyTo.senderName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    {msg.replyTo.text.slice(0, 70)}
                    {msg.replyTo.text.length > 70 ? '...' : ''}
                  </Typography>
                </Box>
              )}

              {/* Attachment: Image */}
              {msg.attachment?.type === 'image' && msg.attachment.url && (
                <Box sx={{ mb: 0.8, borderRadius: 2, overflow: 'hidden' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={msg.attachment.url}
                    alt={msg.attachment.name || 'Uploaded photo'}
                    style={{
                      width: '100%',
                      maxHeight: 320,
                      objectFit: 'cover',
                      display: 'block',
                      borderRadius: 6,
                    }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
                    <IconButton
                      size="small"
                      component="a"
                      href={msg.attachment.url}
                      download={msg.attachment.name || 'whatsapp-image.png'}
                      sx={{ p: 0.3, color: 'text.secondary' }}
                    >
                      <DownloadIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              )}

              {/* Attachment: Document */}
              {msg.attachment?.type === 'document' && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    p: 1.5,
                    bgcolor: mode === 'light' ? '#f0f2f5' : '#111b21',
                    borderRadius: 2,
                    mb: 0.8,
                  }}
                >
                  <DescriptionIcon sx={{ fontSize: 32, color: '#5f66cd' }} />
                  <Box sx={{ flex: 1, overflow: 'hidden' }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}
                    >
                      {msg.attachment.name || 'Document'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {msg.attachment.size || 'PDF Document'}
                    </Typography>
                  </Box>
                  {msg.attachment.url && (
                    <IconButton
                      size="small"
                      component="a"
                      href={msg.attachment.url}
                      download={msg.attachment.name || 'document'}
                      sx={{ color: '#00a884' }}
                    >
                      <DownloadIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              )}

              {/* Attachment: Poll */}
              {msg.attachment?.type === 'poll' && msg.attachment.pollData && (
                <Box sx={{ mb: 0.8, minWidth: 240 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    📊 {msg.attachment.pollData.question}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {msg.attachment.pollData.options.map((opt) => {
                      const totalVotes =
                        msg.attachment?.pollData?.options.reduce((sum, o) => sum + o.votes, 0) || 1;
                      const percent = Math.round((opt.votes / totalVotes) * 100);

                      return (
                        <Box
                          key={opt.id}
                          onClick={() => onVotePoll(msg.id, opt.id)}
                          sx={{
                            p: 1,
                            borderRadius: 1.5,
                            bgcolor: mode === 'light' ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)',
                            cursor: 'pointer',
                            '&:hover': { bgcolor: mode === 'light' ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.1)' },
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Radio size="small" checked={opt.votes > 0} sx={{ p: 0, color: '#00a884' }} />
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {opt.text}
                              </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {opt.votes} vote{opt.votes !== 1 ? 's' : ''}
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={percent}
                            sx={{
                              height: 5,
                              borderRadius: 2,
                              bgcolor: mode === 'light' ? '#e9edef' : '#39464e',
                              '& .MuiLinearProgress-bar': { bgcolor: '#00a884' },
                            }}
                          />
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              )}

              {/* Attachment: Contact Card */}
              {msg.attachment?.type === 'contact' && msg.attachment.contactData && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    p: 1.5,
                    bgcolor: mode === 'light' ? '#f0f2f5' : '#111b21',
                    borderRadius: 2,
                    mb: 0.8,
                  }}
                >
                  <PersonIcon sx={{ fontSize: 32, color: '#00a884' }} />
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {msg.attachment.contactData.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {msg.attachment.contactData.phone}
                    </Typography>
                  </Box>
                </Box>
              )}

              {/* Voice Note Simulation with Interactive Play/Pause */}
              {msg.isVoiceNote ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 210, my: 0.5 }}>
                  <IconButton
                    size="small"
                    onClick={() => toggleVoicePlayback(msg.id)}
                    sx={{
                      bgcolor: '#00a884',
                      color: '#ffffff',
                      '&:hover': { bgcolor: '#008f6f' },
                    }}
                  >
                    {playingVoiceId === msg.id ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
                  </IconButton>
                  <Box sx={{ flex: 1 }}>
                    <Box
                      sx={{
                        height: 4,
                        bgcolor: mode === 'light' ? '#d1d7db' : '#39464e',
                        borderRadius: 2,
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <Box
                        sx={{
                          position: 'absolute',
                          left: 0,
                          width: playingVoiceId === msg.id ? '100%' : '45%',
                          height: '100%',
                          bgcolor: '#00a884',
                          borderRadius: 2,
                          transition: playingVoiceId === msg.id ? 'width 5s linear' : 'width 0.2s ease',
                        }}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.3 }}>
                      <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                        {playingVoiceId === msg.id ? 'Playing...' : msg.voiceDuration || '0:14'}
                      </Typography>
                      <Typography variant="caption" sx={{ fontSize: '0.68rem', color: '#00a884', fontWeight: 600 }}>
                        Voice
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ) : (
                /* Regular Text formatted with proper bold, italic, strikethrough, monospace */
                msg.text && (
                  <Typography
                    component="div"
                    variant="body2"
                    sx={{
                      fontSize: '0.925rem',
                      lineHeight: 1.45,
                      color: 'inherit',
                    }}
                  >
                    {formatWhatsAppText(msg.text)}
                  </Typography>
                )
              )}

              {/* Bottom line: Timestamp & Ticks */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 0.4,
                  mt: 0.3,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: '0.68rem',
                    color: mode === 'light' ? '#667781' : '#8696a0',
                  }}
                >
                  {msg.timestamp}
                </Typography>

                {isOut && (
                  <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
                    {msg.status === 'read' ? (
                      <DoneAllIcon sx={{ fontSize: 14, color: '#53bdeb' }} />
                    ) : msg.status === 'delivered' ? (
                      <DoneAllIcon sx={{ fontSize: 14, color: '#8696a0' }} />
                    ) : msg.status === 'sent' ? (
                      <DoneIcon sx={{ fontSize: 14, color: '#8696a0' }} />
                    ) : (
                      <AccessTimeIcon sx={{ fontSize: 12, color: '#8696a0' }} />
                    )}
                  </Box>
                )}
              </Box>

              {/* Reactions list */}
              {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: -10,
                    right: isOut ? 'auto' : 8,
                    left: isOut ? 8 : 'auto',
                    bgcolor: mode === 'light' ? '#ffffff' : '#202c33',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 3,
                    px: 0.6,
                    py: 0.1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.3,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                    fontSize: '0.75rem',
                  }}
                >
                  {Object.entries(msg.reactions).map(([emoji, count]) => (
                    <span key={emoji}>
                      {emoji} {count > 1 ? count : ''}
                    </span>
                  ))}
                </Box>
              )}

              {/* Hover message action icons */}
              <Box
                className="msg-actions"
                sx={{
                  position: 'absolute',
                  top: -12,
                  right: isOut ? 12 : 'auto',
                  left: isOut ? 'auto' : 12,
                  display: 'flex',
                  gap: 0.3,
                  opacity: 0,
                  transition: 'opacity 0.15s ease, transform 0.15s ease',
                  bgcolor: mode === 'light' ? '#ffffff' : '#202c33',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 3,
                  px: 0.4,
                  py: 0.1,
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  zIndex: 3,
                }}
              >
                <Tooltip title="React">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      setReactionMsgId(msg.id);
                      setReactionAnchorEl(e.currentTarget);
                    }}
                    sx={{ p: 0.3, color: 'text.secondary' }}
                  >
                    <AddReactionOutlinedIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Reply">
                  <IconButton
                    size="small"
                    onClick={() => onReplyMessage(msg)}
                    sx={{ p: 0.3, color: 'text.secondary' }}
                  >
                    <ReplyIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>

                {msg.text && (
                  <Tooltip title="Copy">
                    <IconButton
                      size="small"
                      onClick={() => handleCopyText(msg.text || '')}
                      sx={{ p: 0.3, color: 'text.secondary' }}
                    >
                      <ContentCopyIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                )}

                <Tooltip title="Options">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      setActiveMenuMsg(msg);
                      setMenuAnchorEl(e.currentTarget);
                    }}
                    sx={{ p: 0.3, color: 'text.secondary' }}
                  >
                    <MoreVertIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Box>
        );
      })}

      {/* Typing indicator bubble */}
      {isTyping && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', my: 0.5 }}>
          <Box
            sx={{
              bgcolor: mode === 'light' ? '#ffffff' : '#202c33',
              borderRadius: 3,
              p: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 0.6,
              boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)',
            }}
          >
            <Box
              sx={{
                width: 7,
                height: 7,
                bgcolor: '#00a884',
                borderRadius: '50%',
                animation: 'bounce 1.4s infinite ease-in-out',
                '@keyframes bounce': {
                  '0%, 80%, 100%': { transform: 'scale(0)' },
                  '40%': { transform: 'scale(1.0)' },
                },
              }}
            />
            <Box
              sx={{
                width: 7,
                height: 7,
                bgcolor: '#00a884',
                borderRadius: '50%',
                animation: 'bounce 1.4s infinite ease-in-out',
                animationDelay: '0.2s',
              }}
            />
            <Box
              sx={{
                width: 7,
                height: 7,
                bgcolor: '#00a884',
                borderRadius: '50%',
                animation: 'bounce 1.4s infinite ease-in-out',
                animationDelay: '0.4s',
              }}
            />
          </Box>
        </Box>
      )}

      {/* Reaction Popover */}
      <Menu
        anchorEl={reactionAnchorEl}
        open={Boolean(reactionAnchorEl)}
        onClose={() => setReactionAnchorEl(null)}
        slotProps={{
          paper: {
            sx: {
              p: 0.5,
              bgcolor: mode === 'light' ? '#ffffff' : '#202c33',
              borderRadius: 4,
              boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.5, px: 0.5 }}>
          {quickReactions.map((emoji) => (
            <IconButton
              key={emoji}
              size="small"
              onClick={() => {
                if (reactionMsgId) {
                  onReact(reactionMsgId, emoji);
                }
                setReactionAnchorEl(null);
              }}
              sx={{
                fontSize: '1.25rem',
                p: 0.6,
                transition: 'transform 0.1s',
                '&:hover': { transform: 'scale(1.25)' },
              }}
            >
              {emoji}
            </IconButton>
          ))}
        </Box>
      </Menu>

      {/* Message Context Menu (Clean, No stars) */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={() => setMenuAnchorEl(null)}
        slotProps={{
          paper: {
            sx: {
              bgcolor: mode === 'light' ? '#ffffff' : '#233138',
              color: mode === 'light' ? '#3b4a54' : '#d1d7db',
              minWidth: 150,
            },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            if (activeMenuMsg) {
              onReplyMessage(activeMenuMsg);
            }
            setMenuAnchorEl(null);
          }}
        >
          <ReplyIcon fontSize="small" sx={{ mr: 1 }} />
          Reply
        </MenuItem>

        <MenuItem
          onClick={() => {
            if (activeMenuMsg) {
              handleCopyText(activeMenuMsg.text || activeMenuMsg.attachment?.name || '');
            }
            setMenuAnchorEl(null);
          }}
        >
          <ContentCopyIcon fontSize="small" sx={{ mr: 1 }} />
          Copy
        </MenuItem>

        <MenuItem
          onClick={() => {
            if (activeMenuMsg) {
              onDeleteMessage(activeMenuMsg.id);
            }
            setMenuAnchorEl(null);
          }}
        >
          <DeleteIcon fontSize="small" sx={{ mr: 1, color: '#f15c6d' }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Snackbar notification */}
      <Snackbar
        open={copySnackbarOpen}
        autoHideDuration={2000}
        onClose={() => setCopySnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ width: '100%', bgcolor: '#00a884', color: '#fff' }}>
          Message copied to clipboard!
        </Alert>
      </Snackbar>

      <div ref={bottomRef} />
    </Box>
  );
}
