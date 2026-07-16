import { useEvent } from 'expo';
import { LinearGradient } from 'expo-linear-gradient';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import {
  GestureResponderEvent,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Line, Polygon } from 'react-native-svg';
import { useVideoPlayer, VideoView } from 'expo-video';
import { colors, fonts } from '../theme';

const VIDEO_SOURCE = require('../assets/media/hero_boomerang.mp4');
const WORKBAR_HEIGHT = 46;
const FRAME_CUT = 22;
const FRAME_VOID = '#040102';

type Props = {
  visible: boolean;
  onClose: () => void;
};

export type TrailerModalHandle = {
  play: () => void;
};

type FrameOverlayProps = {
  width: number;
  height: number;
};

function formatTime(value: number) {
  const totalSeconds = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function FrameOverlay({ width, height }: FrameOverlayProps) {
  if (width <= 0 || height <= 0) {
    return null;
  }

  const outline = `0,0 ${width - FRAME_CUT},0 ${width},${FRAME_CUT} ${width},${height} ${FRAME_CUT},${height} 0,${height - FRAME_CUT}`;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Polygon
          points={`${width - FRAME_CUT},0 ${width},0 ${width},${FRAME_CUT}`}
          fill={FRAME_VOID}
        />
        <Polygon
          points={`0,${height - FRAME_CUT} 0,${height} ${FRAME_CUT},${height}`}
          fill={FRAME_VOID}
        />
        <Polygon
          points={outline}
          fill="none"
          stroke="rgba(41,224,255,0.48)"
          strokeWidth={1}
        />
        <Line
          x1={width - FRAME_CUT}
          y1={0}
          x2={width}
          y2={FRAME_CUT}
          stroke={colors.yellow}
          strokeWidth={2}
        />
        <Line
          x1={0}
          y1={height - FRAME_CUT}
          x2={FRAME_CUT}
          y2={height}
          stroke={colors.accent}
          strokeWidth={2}
        />
      </Svg>
    </View>
  );
}

const TrailerModal = forwardRef<TrailerModalHandle, Props>(function TrailerModal(
  { visible, onClose },
  ref
) {
  const { width, height } = useWindowDimensions();
  const [frameSize, setFrameSize] = useState({ width: 0, height: 0 });
  const [timelineWidth, setTimelineWidth] = useState(0);
  const [closeHovered, setCloseHovered] = useState(false);

  const outerPadding = width < 480 ? 10 : 20;
  const availableWidth = Math.max(240, width - outerPadding * 2);
  const availableVideoHeight = Math.max(120, height - outerPadding * 2 - WORKBAR_HEIGHT);
  const panelWidth = Math.min(1040, availableWidth, (availableVideoHeight * 16) / 9);

  const player = useVideoPlayer(VIDEO_SOURCE, (p) => {
    p.loop = true;
    p.muted = Platform.OS === 'web';
    p.timeUpdateEventInterval = 0.1;
  });

  const { isPlaying } = useEvent(player, 'playingChange', {
    isPlaying: player.playing,
  });
  const { status } = useEvent(player, 'statusChange', {
    status: player.status,
  });
  const { currentTime } = useEvent(player, 'timeUpdate', {
    currentTime: player.currentTime,
    currentLiveTimestamp: null,
    currentOffsetFromLive: null,
    bufferedPosition: player.bufferedPosition,
  });

  const playTrailer = useCallback(() => {
    const safeDuration = Number.isFinite(player.duration) ? player.duration : 0;
    if (safeDuration > 0 && player.currentTime >= safeDuration - 0.2) {
      player.currentTime = 0;
    }
    player.play();
  }, [player]);

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        if (Platform.OS === 'web') {
          player.muted = true;
        }
        playTrailer();
      },
    }),
    [playTrailer, player]
  );

  const duration = Number.isFinite(player.duration) ? player.duration : 0;
  const progress = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;
  const progressWidth = `${progress * 100}%` as `${number}%`;
  const statusLabel = status === 'loading' ? 'BUFFERING' : isPlaying ? 'PLAYING' : 'PAUSED';

  const handleClose = () => {
    player.pause();
    onClose();
  };

  const togglePlayback = (event?: GestureResponderEvent) => {
    event?.stopPropagation();
    if (isPlaying) {
      player.pause();
    } else {
      playTrailer();
    }
  };

  const handleSeek = (event: GestureResponderEvent) => {
    event.stopPropagation();
    if (duration <= 0 || timelineWidth <= 0) {
      return;
    }

    const ratio = Math.min(1, Math.max(0, event.nativeEvent.locationX / timelineWidth));
    player.currentTime = ratio * duration;
  };

  return (
    <Modal
      visible={visible}
      animationType={Platform.OS === 'web' ? 'none' : 'fade'}
      transparent
      onRequestClose={handleClose}
      onShow={playTrailer}
    >
      <View style={[styles.backdrop, { padding: outerPadding }]}>
        <Pressable style={styles.backdropClose} onPress={handleClose} />

        <View
          style={[styles.panel, { width: panelWidth }]}
          onLayout={(event) => {
            const next = event.nativeEvent.layout;
            setFrameSize({ width: next.width, height: next.height });
          }}
        >
          <View style={styles.workbar}>
            <View style={styles.workbarTitleRow}>
              <Text style={styles.workbarTitle}>CITYPUNKS // TRAILER_01</Text>
              <View style={styles.workbarRule} />
            </View>

            <View style={styles.workbarActions}>
              <Text style={[styles.statusText, isPlaying && styles.statusTextActive]}>
                {statusLabel}
              </Text>
              <Pressable
                style={[styles.closeButton, closeHovered && styles.closeButtonHovered]}
                onPress={handleClose}
                onHoverIn={() => setCloseHovered(true)}
                onHoverOut={() => setCloseHovered(false)}
                accessibilityRole="button"
                accessibilityLabel="Close trailer"
                hitSlop={8}
              >
                <Text style={[styles.closeText, closeHovered && styles.closeTextHovered]}>
                  {'\u00D7'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.videoShell}>
            <VideoView
              style={styles.video}
              player={player}
              contentFit="cover"
              nativeControls={false}
            />

            <Pressable
              style={styles.videoToggleLayer}
              onPress={togglePlayback}
              accessibilityRole="button"
              accessibilityLabel={isPlaying ? 'Pause trailer' : 'Play trailer'}
            />

            {!isPlaying && (
              <View pointerEvents="none" style={styles.centerControl}>
                <View style={styles.centerPlayButton}>
                  <Text style={styles.centerPlayIcon}>{'\u25B6'}</Text>
                </View>
              </View>
            )}

            <LinearGradient
              colors={['rgba(3,2,5,0)', 'rgba(3,2,5,0.9)']}
              locations={[0, 1]}
              style={styles.controlsShade}
              pointerEvents="none"
            />

            <View style={styles.controls}>
              <Pressable
                style={({ pressed }) => [styles.playButton, pressed && styles.playButtonPressed]}
                onPress={togglePlayback}
                accessibilityRole="button"
                accessibilityLabel={isPlaying ? 'Pause trailer' : 'Play trailer'}
              >
                {isPlaying ? (
                  <View style={styles.pauseIcon}>
                    <View style={styles.pauseBar} />
                    <View style={styles.pauseBar} />
                  </View>
                ) : (
                  <Text style={styles.playIcon}>{'\u25B6'}</Text>
                )}
              </Pressable>

              <View style={styles.timelineGroup}>
                <Pressable
                  style={styles.timelineHitArea}
                  onLayout={(event) => setTimelineWidth(event.nativeEvent.layout.width)}
                  onPress={handleSeek}
                  accessibilityRole="adjustable"
                  accessibilityLabel="Trailer progress"
                >
                  <View style={styles.timelineTrack}>
                    <View style={[styles.timelineProgress, { width: progressWidth }]} />
                  </View>
                </Pressable>

                <View style={styles.timeRow}>
                  <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
                  <Text style={styles.timeText}>{formatTime(duration)}</Text>
                </View>
              </View>

            </View>
          </View>

          <FrameOverlay width={frameSize.width} height={frameSize.height} />
        </View>
      </View>
    </Modal>
  );
});

export default TrailerModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4,1,2,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdropClose: {
    ...StyleSheet.absoluteFill,
    zIndex: 0,
  },
  panel: {
    position: 'relative',
    zIndex: 1,
    backgroundColor: '#050509',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 22,
    elevation: 12,
  },
  workbar: {
    height: WORKBAR_HEIGHT,
    backgroundColor: '#0e0a11',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(41,224,255,0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: FRAME_CUT + 8,
  },
  workbarTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    gap: 12,
  },
  workbarTitle: {
    color: 'rgba(245,246,248,0.62)',
    fontFamily: fonts.headingSemiBold,
    fontSize: 10,
    letterSpacing: 1.8,
  },
  workbarRule: {
    height: 1,
    maxWidth: 110,
    flex: 1,
    backgroundColor: 'rgba(245,246,248,0.1)',
  },
  workbarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginLeft: 12,
  },
  statusText: {
    color: 'rgba(245,246,248,0.38)',
    fontFamily: fonts.headingSemiBold,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  statusTextActive: {
    color: colors.yellow,
  },
  closeButton: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: 'rgba(245,246,248,0.16)',
    backgroundColor: 'rgba(245,246,248,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonHovered: {
    borderColor: colors.yellow,
    backgroundColor: 'rgba(255,233,74,0.1)',
  },
  closeText: {
    color: colors.white,
    fontFamily: fonts.heading,
    fontSize: 19,
    lineHeight: 21,
  },
  closeTextHovered: {
    color: colors.yellow,
  },
  videoShell: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    overflow: 'hidden',
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoToggleLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 70,
    left: 0,
    zIndex: 1,
  },
  centerControl: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPlayButton: {
    width: 58,
    height: 58,
    borderWidth: 1,
    borderColor: 'rgba(255,233,74,0.72)',
    backgroundColor: 'rgba(5,3,7,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  centerPlayIcon: {
    color: colors.yellow,
    fontSize: 17,
    transform: [{ rotate: '-45deg' }, { translateX: 2 }],
  },
  controlsShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '34%',
    zIndex: 2,
  },
  controls: {
    position: 'absolute',
    left: FRAME_CUT + 10,
    right: 18,
    bottom: 14,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  playButton: {
    width: 38,
    height: 34,
    borderWidth: 1,
    borderColor: colors.yellow,
    backgroundColor: 'rgba(255,233,74,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonPressed: {
    backgroundColor: 'rgba(255,233,74,0.2)',
  },
  playIcon: {
    color: colors.yellow,
    fontSize: 11,
    transform: [{ translateX: 1 }],
  },
  pauseIcon: {
    flexDirection: 'row',
    gap: 4,
  },
  pauseBar: {
    width: 3,
    height: 12,
    backgroundColor: colors.yellow,
  },
  timelineGroup: {
    flex: 1,
    minWidth: 0,
  },
  timelineHitArea: {
    height: 18,
    justifyContent: 'center',
  },
  timelineTrack: {
    height: 2,
    backgroundColor: 'rgba(245,246,248,0.2)',
    overflow: 'hidden',
  },
  timelineProgress: {
    height: '100%',
    backgroundColor: colors.yellow,
    shadowColor: colors.yellow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 1,
  },
  timeText: {
    color: 'rgba(245,246,248,0.52)',
    fontFamily: fonts.headingSemiBold,
    fontSize: 9,
    letterSpacing: 1,
  },
});
