import { TestBed } from '@angular/core/testing';
import { Studio } from './studio';

describe('Studio', () => {
  let service: Studio;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Studio);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
