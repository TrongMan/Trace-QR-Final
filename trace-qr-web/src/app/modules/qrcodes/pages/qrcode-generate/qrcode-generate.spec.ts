import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QRCodeGenerateComponent } from './qrcode-generate.component';

describe('QRCodeGenerateComponent', () => {
  let component: QRCodeGenerateComponent;
  let fixture: ComponentFixture<QRCodeGenerateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QRCodeGenerateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QRCodeGenerateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
