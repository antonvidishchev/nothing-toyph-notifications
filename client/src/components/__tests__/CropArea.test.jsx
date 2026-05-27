import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import CropArea from '../CropArea.jsx';
import { CROP_SIZE, clampPan } from '../../utils/cropUtils.js';

const CIRCLE_R = CROP_SIZE / 2;

function renderCropArea(overrides = {}) {
  const props = {
    imgSrc: 'blob:crop-image',
    imgNaturalWidth: 400,
    imgNaturalHeight: 400,
    zoom: 1,
    panX: 0,
    panY: 0,
    minZoom: 0.5,
    maxZoom: 2,
    imgLoaded: true,
    imgError: null,
    onPan: vi.fn(),
    onZoom: vi.fn(),
    onImageLoad: vi.fn(),
    onImageError: vi.fn(),
    imgRef: undefined,
    ...overrides,
  };

  const { unmount } = render(<CropArea {...props} />);

  const area = screen.getByTestId('crop-area');
  area.setPointerCapture = vi.fn();
  area.releasePointerCapture = vi.fn();

  return {
    props,
    area,
    img: screen.queryByTestId('crop-image'),
    unmount,
  };
}

describe('CropArea', () => {
  it('renders the image element with the provided src and the mask overlay', () => {
    const { img } = renderCropArea();

    expect(screen.getByTestId('crop-area')).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'blob:crop-image');
    expect(screen.getByTestId('crop-mask-overlay')).toBeInTheDocument();
  });

  it('calls onImageLoad with the image natural dimensions', () => {
    const { img, props } = renderCropArea({ imgLoaded: false });

    Object.defineProperty(img, 'naturalWidth', { value: 640, configurable: true });
    Object.defineProperty(img, 'naturalHeight', { value: 480, configurable: true });

    fireEvent.load(img);

    expect(props.onImageLoad).toHaveBeenCalledTimes(1);
    expect(props.onImageLoad).toHaveBeenCalledWith(640, 480);
  });

  it('calls onImageError when the image fails to load', () => {
    const { img, props } = renderCropArea();

    fireEvent.error(img);

    expect(props.onImageError).toHaveBeenCalledTimes(1);
  });

  it('pans on single-pointer drag and releases pointer capture on pointerup', () => {
    const { area, props } = renderCropArea({
      imgNaturalWidth: 600,
      imgNaturalHeight: 600,
    });

    fireEvent.pointerDown(area, { pointerId: 1, clientX: 100, clientY: 120, pointerType: 'mouse' });
    fireEvent.pointerMove(area, { pointerId: 1, clientX: 130, clientY: 155, pointerType: 'mouse' });
    fireEvent.pointerUp(area, { pointerId: 1, clientX: 130, clientY: 155, pointerType: 'mouse' });

    expect(area.setPointerCapture).toHaveBeenCalledWith(1);
    expect(props.onPan).toHaveBeenCalledWith(30, 35);
    expect(area.releasePointerCapture).toHaveBeenCalledWith(1);
  });

  it('clamps pan to the allowed bounds while dragging', () => {
    const { area, props } = renderCropArea();

    fireEvent.pointerDown(area, { pointerId: 1, clientX: 50, clientY: 60, pointerType: 'mouse' });
    fireEvent.pointerMove(area, { pointerId: 1, clientX: 500, clientY: 600, pointerType: 'mouse' });

    const expected = clampPan(450, 540, 1, 400, 400, CIRCLE_R);
    expect(props.onPan).toHaveBeenLastCalledWith(expected.panX, expected.panY);
  });

  it('zooms on wheel events and prevents the default page scroll behavior', () => {
    const { area, props } = renderCropArea();
    const wheelEvent = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      deltaY: -120,
    });

    area.dispatchEvent(wheelEvent);

    expect(wheelEvent.defaultPrevented).toBe(true);
    expect(props.onZoom).toHaveBeenCalledTimes(1);
    expect(props.onZoom.mock.calls[0][0]).toBeCloseTo(1.1, 5);
    expect(props.onPan).toHaveBeenCalledWith(0, 0);
  });

  it('clamps wheel zoom to the configured min and max bounds', () => {
    const zoomIn = renderCropArea({ zoom: 2, maxZoom: 2 });
    zoomIn.area.dispatchEvent(
      new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -120 }),
    );
    expect(zoomIn.props.onZoom).toHaveBeenCalledWith(2);
    zoomIn.unmount();

    const zoomOut = renderCropArea({ zoom: 0.5, minZoom: 0.5 });
    zoomOut.area.dispatchEvent(
      new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: 120 }),
    );
    expect(zoomOut.props.onZoom).toHaveBeenCalledWith(0.5);
  });

  it('releases pointer capture and stops dragging cleanly on pointercancel', () => {
    const { area, props } = renderCropArea();

    fireEvent.pointerDown(area, { pointerId: 1, clientX: 100, clientY: 100, pointerType: 'touch' });
    expect(area.style.cursor).toBe('grabbing');

    fireEvent.pointerCancel(area, {
      pointerId: 1,
      clientX: 100,
      clientY: 100,
      pointerType: 'touch',
    });

    expect(area.releasePointerCapture).toHaveBeenCalledWith(1);
    expect(area.style.cursor).toBe('grab');

    props.onPan.mockClear();
    fireEvent.pointerMove(area, { pointerId: 1, clientX: 140, clientY: 140, pointerType: 'touch' });
    expect(props.onPan).not.toHaveBeenCalled();
  });

  it('handles two-pointer pinch zoom and clamps the resulting pan', () => {
    const { area, props } = renderCropArea();

    fireEvent.pointerDown(area, { pointerId: 1, clientX: 100, clientY: 100, pointerType: 'touch' });
    fireEvent.pointerDown(area, { pointerId: 2, clientX: 100, clientY: 200, pointerType: 'touch' });
    fireEvent.pointerMove(area, { pointerId: 2, clientX: 100, clientY: 300, pointerType: 'touch' });

    expect(props.onZoom).toHaveBeenCalledWith(2);
    expect(props.onPan).toHaveBeenCalledWith(0, 0);
  });

  it('prevents the browser context menu during interaction', () => {
    const { area } = renderCropArea();

    fireEvent.pointerDown(area, {
      pointerId: 1,
      button: 2,
      clientX: 120,
      clientY: 120,
      pointerType: 'mouse',
    });
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
    const dispatchResult = area.dispatchEvent(event);

    expect(dispatchResult).toBe(false);
    expect(event.defaultPrevented).toBe(true);
  });
});
